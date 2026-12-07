import 'server-only'

import { writeClient } from '@/sanity/lib/writeClient'

import { downloadImage, toFeedWebp } from './images'
import {
  fetchRecentMedia,
  fetchRecentMediaIds,
  pickImageUrl,
  refreshAccessToken,
  type InstagramMedia,
} from './instagram'

// Sync do Instagram para o Sanity, chamado pelo cron da Hostinger de hora em hora.
// Etapas: trava -> token (renova se > 24 h) -> checagem rápida -> posts novos ->
// legendas -> limpeza -> syncStatus. Idempotente: rodar duas vezes não duplica nada.

const STATUS_ID = 'syncStatus'
const SECRETS_ID = 'secrets.instagram'
const FEED_SIZE = 12
const MAX_NEW_PER_RUN = 6
const LOCK_MS = 10 * 60 * 1000
const REFRESH_AFTER_MS = 24 * 60 * 60 * 1000

export type SyncResult = {
  status: 'locked' | 'unchanged' | 'synced'
  changed: boolean
  created: number
  updated: number
  deleted: number
  skipped: number
  pending: number
  tokenRefreshed: boolean
  postErrors: string[]
}

type SecretsDoc = {
  _id: string
  accessToken?: string
  refreshedAt?: string
  expiresAt?: string
}

type StatusDoc = {
  _id: string
  _rev: string
  lockUntil?: string
  syncedIds?: string[]
}

type ExistingPost = {
  _id: string
  igId: string
  caption: string | null
  assetRef: string | null
}

const EMPTY_RESULT: Omit<SyncResult, 'status'> = {
  changed: false,
  created: 0,
  updated: 0,
  deleted: 0,
  skipped: 0,
  pending: 0,
  tokenRefreshed: false,
  postErrors: [],
}

export async function runInstagramSync(now = new Date()): Promise<SyncResult> {
  if (!process.env.SANITY_API_WRITE_TOKEN) {
    throw new Error('Falta a variável SANITY_API_WRITE_TOKEN.')
  }

  if (!(await acquireLock(now))) {
    return { status: 'locked', ...EMPTY_RESULT }
  }

  try {
    const { result, syncedIds, tokenExpiresAt } = await sync(now)

    const patch = writeClient
      .patch(STATUS_ID)
      .set({
        lastRunAt: now.toISOString(),
        lastSuccessAt: now.toISOString(),
        consecutiveFailures: 0,
        ...(tokenExpiresAt ? { tokenExpiresAt } : {}),
        // Só grava a lista quando não sobra post pendente (ver plano, Etapa 4.2).
        ...(syncedIds ? { syncedIds } : {}),
      })
      .unset(['lockUntil'])

    // Falhas em posts isolados não derrubam a execução, mas ficam visíveis no Studio.
    if (result.postErrors.length > 0) patch.set({ lastError: result.postErrors.join('\n') })
    else patch.unset(['lastError'])

    await patch.commit()
    return result
  } catch (error) {
    await writeClient
      .patch(STATUS_ID)
      .setIfMissing({ consecutiveFailures: 0 })
      .inc({ consecutiveFailures: 1 })
      .set({ lastRunAt: now.toISOString(), lastError: errorMessage(error) })
      .unset(['lockUntil'])
      .commit()
      .catch(() => undefined)
    throw error
  }
}

/** Trava contra execuções simultâneas, com ifRevisionId: só uma consegue gravar. */
async function acquireLock(now: Date): Promise<boolean> {
  await writeClient.createIfNotExists({
    _id: STATUS_ID,
    _type: 'syncStatus',
    consecutiveFailures: 0,
  })
  const status = await writeClient.getDocument<StatusDoc>(STATUS_ID)
  if (!status) throw new Error('Documento syncStatus não encontrado.')
  if (status.lockUntil && new Date(status.lockUntil) > now) return false

  try {
    await writeClient
      .patch(STATUS_ID)
      .ifRevisionId(status._rev)
      .set({ lockUntil: new Date(now.getTime() + LOCK_MS).toISOString() })
      .commit()
    return true
  } catch (error) {
    // 409: outra execução mudou o documento entre a leitura e a gravação.
    if ((error as { statusCode?: number }).statusCode === 409) return false
    throw error
  }
}

async function getToken(now: Date) {
  const secrets = await writeClient.getDocument<SecretsDoc>(SECRETS_ID)
  if (!secrets?.accessToken) {
    throw new Error(
      'Token do Instagram não encontrado em secrets.instagram. Rode o script scripts/seed-token.mjs.',
    )
  }

  let token = secrets.accessToken
  let expiresAt = secrets.expiresAt ?? null
  let refreshed = false

  const refreshedAt = secrets.refreshedAt ? new Date(secrets.refreshedAt) : null
  if (!refreshedAt || now.getTime() - refreshedAt.getTime() > REFRESH_AFTER_MS) {
    try {
      const result = await refreshAccessToken(token)
      token = result.accessToken
      expiresAt = new Date(now.getTime() + result.expiresIn * 1000).toISOString()
      await writeClient
        .patch(SECRETS_ID)
        .set({ accessToken: token, refreshedAt: now.toISOString(), expiresAt })
        .commit()
      refreshed = true
    } catch (error) {
      // Se o token atual ainda vale, segue com ele; o aviso de expiração aparece no Studio.
      const stillValid = expiresAt ? new Date(expiresAt) > now : false
      if (!stillValid) throw error
    }
  }

  return { token, expiresAt, refreshed }
}

async function sync(now: Date) {
  const { token, expiresAt, refreshed } = await getToken(now)
  const result: SyncResult = { status: 'synced', ...EMPTY_RESULT, tokenRefreshed: refreshed }

  // Checagem rápida: compara a lista inteira (não só o mais recente), para detectar
  // também posts antigos apagados no Instagram.
  const status = await writeClient.getDocument<StatusDoc>(STATUS_ID)
  const latestIds = await fetchRecentMediaIds(token, FEED_SIZE)
  if (sameList(latestIds, status?.syncedIds)) {
    return {
      result: { ...result, status: 'unchanged' as const },
      syncedIds: latestIds,
      tokenExpiresAt: expiresAt,
    }
  }

  const media = await fetchRecentMedia(token, FEED_SIZE)
  const apiIds = media.map((item) => item.id)
  const existing = await writeClient.fetch<ExistingPost[]>(
    `*[_type == "instagramPost"]{ _id, igId, caption, "assetRef": image.asset._ref }`,
  )
  const existingByIgId = new Map(existing.map((post) => [post.igId, post]))

  // Posts novos (do mais novo para o mais antigo) e legendas alteradas.
  const captionPatches = writeClient.transaction()
  let attempts = 0
  for (const item of media) {
    const current = existingByIgId.get(item.id)
    if (current) {
      const caption = item.caption ?? null
      if ((current.caption ?? null) !== caption) {
        captionPatches.patch(current._id, (patch) =>
          caption ? patch.set({ caption }) : patch.unset(['caption']),
        )
        result.updated += 1
      }
      continue
    }

    if (attempts >= MAX_NEW_PER_RUN) {
      result.pending += 1
      continue
    }
    attempts += 1

    const outcome = await createPost(item)
    if (outcome === 'created') result.created += 1
    else if (outcome === 'skipped') result.skipped += 1
    else {
      result.pending += 1
      result.postErrors.push(`Post ${item.id}: ${outcome.error}`)
    }
  }
  if (result.updated > 0) await captionPatches.commit()

  // Limpeza: fica só o que está entre os 12 mais recentes da API.
  const keep = new Set(apiIds)
  const stale = existing.filter((post) => !keep.has(post.igId))
  if (stale.length > 0) {
    await deletePosts(stale)
    result.deleted = stale.length
  }

  result.changed = result.created + result.updated + result.deleted > 0
  return {
    result,
    syncedIds: result.pending === 0 ? apiIds : null,
    tokenExpiresAt: expiresAt,
  }
}

async function createPost(
  item: InstagramMedia,
): Promise<'created' | 'skipped' | { error: string }> {
  const imageUrl = pickImageUrl(item)
  if (!imageUrl) return 'skipped'

  try {
    const webp = await toFeedWebp(await downloadImage(imageUrl))
    // O Sanity deduplica assets por conteúdo: repetir o upload não cria cópia.
    const asset = await writeClient.assets.upload('image', webp, {
      filename: `instagram-${item.id}.webp`,
      contentType: 'image/webp',
    })
    await writeClient.createIfNotExists({
      _id: `ig-${item.id}`,
      _type: 'instagramPost',
      igId: item.id,
      ...(item.caption ? { caption: item.caption } : {}),
      mediaType: item.media_type,
      permalink: item.permalink,
      timestamp: item.timestamp,
      image: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
    })
    return 'created'
  } catch (error) {
    return { error: errorMessage(error) }
  }
}

/** Apaga posts e seus assets numa transação. Se o asset não puder sair, apaga só os posts. */
async function deletePosts(posts: ExistingPost[]) {
  const withAssets = writeClient.transaction()
  for (const post of posts) withAssets.delete(post._id)
  for (const post of posts) if (post.assetRef) withAssets.delete(post.assetRef)

  try {
    await withAssets.commit()
  } catch {
    const docsOnly = writeClient.transaction()
    for (const post of posts) docsOnly.delete(post._id)
    await docsOnly.commit()
  }
}

function sameList(a: string[], b: string[] | undefined) {
  return Array.isArray(b) && a.length === b.length && a.every((id, index) => id === b[index])
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}
