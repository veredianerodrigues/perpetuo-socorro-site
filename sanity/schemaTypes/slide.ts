import { ImagesIcon } from '@sanity/icons/Images'
import { defineField, defineType } from 'sanity'

import { parseImageRef } from '../lib/asset-ref'

const MIN_BANNER_WIDTH = 1600
const ACCEPTED_FORMATS = ['webp', 'png', 'jpg']

export const slide = defineType({
  name: 'slide',
  title: 'Banner',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'image',
      title: 'Imagem',
      type: 'image',
      description:
        'PNG ou JPG de até 15 MB, com pelo menos 1600 px de largura. A imagem é convertida para WebP antes de subir.',
      // Sem `accept`: o arquivo que sobe já é WebP e seria recusado por um accept de PNG/JPG.
      options: { hotspot: true },
      // A entrada (PNG/JPG, 15 MB) é checada na fonte "Enviar imagem", antes da conversão.
      // Aqui se valida o asset que já está no Sanity, que chega em WebP.
      validation: (rule) => [
        rule.required().error('Escolha uma imagem.'),
        rule.custom((value) => {
          const info = parseImageRef(value?.asset?._ref)
          if (!info) return true
          if (!ACCEPTED_FORMATS.includes(info.format)) {
            return `Formato ${info.format.toUpperCase()} não é aceito. Envie PNG ou JPG.`
          }
          return true
        }),
        rule
          .custom((value) => {
            const info = parseImageRef(value?.asset?._ref)
            if (info && info.width < MIN_BANNER_WIDTH) {
              return `A imagem tem ${info.width} px de largura. Abaixo de ${MIN_BANNER_WIDTH} px o banner fica borrado em telas grandes.`
            }
            return true
          })
          .warning(),
      ],
    }),
    defineField({
      name: 'alt',
      title: 'Descrição da imagem',
      type: 'string',
      description:
        'Descreva o que o banner mostra e o texto escrito nele. É lido por quem usa leitor de tela.',
      validation: (rule) => rule.required().error('Descreva a imagem.'),
    }),
    defineField({
      name: 'link',
      type: 'url',
      description: 'Opcional. Para onde o banner leva ao ser clicado.',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'], allowRelative: true }),
    }),
    defineField({
      name: 'order',
      title: 'Ordem',
      type: 'number',
      description: 'Os banners aparecem do menor para o maior número.',
      initialValue: 10,
      validation: (rule) => rule.integer().min(0),
    }),
    defineField({
      name: 'active',
      title: 'Ativo',
      type: 'boolean',
      description: 'Desligue para tirar o banner do site sem apagá-lo.',
      initialValue: true,
    }),
    defineField({
      name: 'startDate',
      title: 'Início',
      type: 'datetime',
      description: 'Opcional. O banner só aparece a partir desta data.',
    }),
    defineField({
      name: 'endDate',
      title: 'Fim',
      type: 'datetime',
      description: 'Opcional. O banner sai do ar nesta data.',
      validation: (rule) =>
        rule.custom((endDate, context) => {
          const startDate = context.document?.startDate as string | undefined
          if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
            return 'O fim precisa ser depois do início.'
          }
          return true
        }),
    }),
  ],
  orderings: [
    {
      title: 'Ordem no site',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'alt',
      media: 'image',
      active: 'active',
      order: 'order',
      endDate: 'endDate',
    },
    prepare({ title, media, active, order, endDate }) {
      const ended = endDate && new Date(endDate) < new Date()
      const status = active === false ? 'Desativado' : ended ? 'Encerrado' : 'Ativo'
      return {
        title: title || 'Banner sem descrição',
        subtitle: `${order ?? '-'} · ${status}`,
        media,
      }
    },
  },
})
