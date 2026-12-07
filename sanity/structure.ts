import { CogIcon } from '@sanity/icons/Cog'
import { HeartIcon } from '@sanity/icons/Heart'
import { ImagesIcon } from '@sanity/icons/Images'
import { SyncIcon } from '@sanity/icons/Sync'
import type { StructureResolver } from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Conteúdo')
    .items([
      S.listItem()
        .title('Configurações do site')
        .id('siteSettings')
        .icon(CogIcon)
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings')
            .title('Configurações do site'),
        ),

      S.divider(),

      S.listItem()
        .title('Banners')
        .id('slides')
        .icon(ImagesIcon)
        .child(
          S.documentTypeList('slide')
            .title('Banners')
            .defaultOrdering([{ field: 'order', direction: 'asc' }]),
        ),

      S.divider(),

      S.listItem()
        .title('Instagram')
        .id('instagram')
        .icon(HeartIcon)
        .child(
          S.list()
            .title('Instagram')
            .items([
              S.listItem()
                .title('Status da sincronização')
                .id('syncStatus')
                .icon(SyncIcon)
                .child(
                  S.document()
                    .schemaType('syncStatus')
                    .documentId('syncStatus')
                    .title('Status da sincronização'),
                ),
              S.listItem()
                .title('Posts sincronizados')
                .id('instagramPosts')
                .icon(HeartIcon)
                .child(
                  S.documentTypeList('instagramPost')
                    .title('Posts sincronizados')
                    .defaultOrdering([{ field: 'timestamp', direction: 'desc' }])
                    .canHandleIntent(() => false),
                ),
            ]),
        ),
    ])
