import { HeartIcon } from '@sanity/icons/Heart'
import { defineField, defineType } from 'sanity'

// Gravado só pelo sync do Instagram (/api/cron/instagram), com _id "ig-<igId>".
// Somente leitura no Studio e fora do menu de criação (ver sanity.config.ts).
export const instagramPost = defineType({
  name: 'instagramPost',
  title: 'Post do Instagram',
  type: 'document',
  icon: HeartIcon,
  readOnly: true,
  fields: [
    defineField({ name: 'igId', title: 'Id no Instagram', type: 'string' }),
    defineField({ name: 'caption', title: 'Legenda', type: 'text', rows: 4 }),
    defineField({
      name: 'mediaType',
      title: 'Tipo',
      type: 'string',
      options: {
        list: [
          { title: 'Imagem', value: 'IMAGE' },
          { title: 'Vídeo ou Reels', value: 'VIDEO' },
          { title: 'Carrossel', value: 'CAROUSEL_ALBUM' },
        ],
      },
    }),
    defineField({ name: 'image', title: 'Imagem', type: 'image' }),
    defineField({ name: 'permalink', title: 'Link do post', type: 'url' }),
    defineField({ name: 'timestamp', title: 'Publicado em', type: 'datetime' }),
  ],
  orderings: [
    {
      title: 'Mais recentes',
      name: 'timestampDesc',
      by: [{ field: 'timestamp', direction: 'desc' }],
    },
  ],
  preview: {
    select: { caption: 'caption', media: 'image', timestamp: 'timestamp', mediaType: 'mediaType' },
    prepare({ caption, media, timestamp, mediaType }) {
      const date = timestamp ? new Date(timestamp).toLocaleDateString('pt-BR') : ''
      const type =
        mediaType === 'VIDEO' ? 'Vídeo' : mediaType === 'CAROUSEL_ALBUM' ? 'Carrossel' : 'Imagem'
      return {
        title: caption ? caption.slice(0, 80) : 'Post sem legenda',
        subtitle: [date, type].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
