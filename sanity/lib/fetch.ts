import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { client } from './client'
import { ACTIVE_SLIDES_QUERY, INSTAGRAM_POSTS_QUERY, SETTINGS_QUERY } from './queries'

// Com cacheComponents, o cache é feito com 'use cache' + cacheTag + cacheLife.
// - As tags são invalidadas sob demanda: webhook do Sanity (/api/revalidate, Etapa 5)
//   e sync do Instagram (/api/cron/instagram, Etapa 4), com revalidateTag(tag, 'max').
// - cacheLife('hours') é a rede de segurança: no máximo 1 h sem atualizar, mesmo sem webhook.
//   Ele também faz banners agendados entrarem e saírem do ar, já que a query usa now().

export const CACHE_TAGS = {
  settings: 'settings',
  slides: 'slides',
  instagram: 'instagram',
} as const

export async function getSettings() {
  'use cache'
  cacheTag(CACHE_TAGS.settings)
  cacheLife('hours')
  return client.fetch(SETTINGS_QUERY)
}

export async function getActiveSlides() {
  'use cache'
  cacheTag(CACHE_TAGS.slides)
  cacheLife('hours')
  return client.fetch(ACTIVE_SLIDES_QUERY)
}

export async function getInstagramPosts() {
  'use cache'
  cacheTag(CACHE_TAGS.instagram)
  cacheLife('hours')
  return client.fetch(INSTAGRAM_POSTS_QUERY)
}
