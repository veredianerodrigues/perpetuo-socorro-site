import { banners } from './banners'
import { instagramPost } from './instagram-post'
import { siteSettings } from './site-settings'
import { slide } from './slide'
import { syncStatus } from './sync-status'

export const schemaTypes = [siteSettings, banners, slide, instagramPost, syncStatus]

// Documentos com _id fixo (um só de cada).
export const SINGLETON_TYPES = ['siteSettings', 'banners', 'syncStatus'] as const

// Tipos que a equipe não cria pelo Studio: singletons e os posts gravados pelo sync.
export const NOT_CREATABLE_TYPES: string[] = [...SINGLETON_TYPES, 'instagramPost']

// Tipos gravados só pelo sync: nenhuma ação de edição no Studio.
export const SYNC_ONLY_TYPES: string[] = ['instagramPost', 'syncStatus']
