import 'server-only'

// Cliente mínimo da Instagram API with Instagram Login (graph.instagram.com).
// Isolado aqui para que mudanças da Meta fiquem em um arquivo só.

const GRAPH_URL = 'https://graph.instagram.com'
const API_TIMEOUT_MS = 10_000

export type InstagramMediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'

type InstagramChild = {
  id: string
  media_type: InstagramMediaType
  media_url?: string
  thumbnail_url?: string
}

export type InstagramMedia = {
  id: string
  caption?: string
  media_type: InstagramMediaType
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
  children?: { data: InstagramChild[] }
}

export class InstagramApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'InstagramApiError'
  }
}

async function graphGet<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(path, GRAPH_URL)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)

  const response = await fetch(url, {
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
    cache: 'no-store',
  })
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    // Nunca incluir a URL (ela leva o token) na mensagem de erro.
    const detail = body?.error?.message ?? response.statusText
    throw new InstagramApiError(`Instagram ${path}: ${detail}`, response.status)
  }
  return body as T
}

/** Ids dos posts mais recentes, do mais novo para o mais antigo. Chamada leve. */
export async function fetchRecentMediaIds(token: string, limit: number): Promise<string[]> {
  const result = await graphGet<{ data: { id: string }[] }>('/me/media', {
    fields: 'id',
    limit: String(limit),
    access_token: token,
  })
  return result.data.map((item) => item.id)
}

/** Posts completos; `children` vem expandido para evitar uma chamada por carrossel. */
export async function fetchRecentMedia(token: string, limit: number): Promise<InstagramMedia[]> {
  const result = await graphGet<{ data: InstagramMedia[] }>('/me/media', {
    fields:
      'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}',
    limit: String(limit),
    access_token: token,
  })
  return result.data
}

/**
 * Renova o token de longa duração (60 dias). A Meta só aceita tokens com mais de 24 h
 * e ainda válidos.
 */
export async function refreshAccessToken(
  token: string,
): Promise<{ accessToken: string; expiresIn: number }> {
  const result = await graphGet<{ access_token: string; expires_in: number }>(
    '/refresh_access_token',
    { grant_type: 'ig_refresh_token', access_token: token },
  )
  return { accessToken: result.access_token, expiresIn: result.expires_in }
}

/**
 * Imagem que representa o post no feed:
 * IMAGE usa media_url; VIDEO/Reels usa thumbnail_url; CAROUSEL_ALBUM usa o primeiro filho.
 * Sem imagem disponível, devolve null e o post é ignorado.
 */
export function pickImageUrl(media: InstagramMedia): string | null {
  if (media.media_type === 'IMAGE') return media.media_url ?? null
  if (media.media_type === 'VIDEO') return media.thumbnail_url ?? null
  const first = media.children?.data?.[0]
  if (first) {
    return first.media_type === 'VIDEO'
      ? (first.thumbnail_url ?? null)
      : (first.media_url ?? null)
  }
  return media.media_url ?? media.thumbnail_url ?? null
}
