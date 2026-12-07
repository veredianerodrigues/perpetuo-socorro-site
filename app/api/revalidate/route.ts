import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'
import { parseBody } from 'next-sanity/webhook'

import { CACHE_TAGS } from '@/sanity/lib/fetch'

// Webhook do Sanity: ao publicar banners ou configurações, revalida a parte da página
// que mudou. Configuração do webhook no plano (Etapa 5): filtro
// _type in ["banners", "siteSettings"] e projeção {_type}.

type WebhookPayload = { _type?: string }

const TAG_BY_TYPE: Record<string, string> = {
  banners: CACHE_TAGS.slides,
  siteSettings: CACHE_TAGS.settings,
}

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) {
    return Response.json({ ok: false, error: 'Falta SANITY_REVALIDATE_SECRET' }, { status: 500 })
  }

  try {
    // O terceiro argumento espera alguns segundos para o CDN do Sanity atualizar
    // antes de revalidar; sem ele, a página poderia ser refeita com dados antigos.
    const { isValidSignature, body } = await parseBody<WebhookPayload>(request, secret, true)

    if (!isValidSignature) {
      return Response.json({ ok: false, error: 'Assinatura inválida' }, { status: 401 })
    }

    const tag = body?._type ? TAG_BY_TYPE[body._type] : undefined
    if (!tag) {
      return Response.json({ ok: false, error: `Tipo não tratado: ${body?._type}` }, { status: 400 })
    }

    revalidateTag(tag, 'max')
    return Response.json({ ok: true, revalidated: tag })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return Response.json({ ok: false, error: message }, { status: 500 })
  }
}
