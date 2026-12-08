import { timingSafeEqual } from 'node:crypto'

import { revalidateTag } from 'next/cache'

import { purgeHostingerCdn } from '@/lib/hostinger-cdn'
import { runInstagramSync } from '@/lib/instagram-sync'
import { CACHE_TAGS } from '@/sanity/lib/fetch'

// Chamado pelo cron da Hostinger de hora em hora:
// curl -fsS --max-time 120 -H "Authorization: Bearer <CRON_SECRET>" https://perpetuosocorroneva.com.br/api/cron/instagram

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ ok: false, error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const result = await runInstagramSync()

    // `expire: 0` + limpeza do CDN da Hostinger: ver lib/hostinger-cdn.ts.
    if (result.changed) revalidateTag(CACHE_TAGS.instagram, { expire: 0 })
    // Banners agendados entram e saem do ar em até 1 h, mesmo sem publicação nova.
    if (result.status !== 'locked') revalidateTag(CACHE_TAGS.slides, { expire: 0 })

    const cdn = result.status !== 'locked' ? await purgeHostingerCdn() : undefined
    if (cdn && 'error' in cdn) {
      console.error('[cron/instagram] falha ao limpar o CDN da Hostinger:', cdn.error)
    }

    return Response.json({ ok: true, ...result, cdn })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    // Status de erro para o `curl -f` do cron registrar a falha no log da Hostinger.
    return Response.json({ ok: false, error: message }, { status: 500 })
  }
}

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header = request.headers.get('authorization') ?? ''
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(header)
  return received.length === expected.length && timingSafeEqual(received, expected)
}
