import { ImageIcon } from '@sanity/icons/Image'
import { defineField, defineType } from 'sanity'

import { parseImageRef } from '../lib/asset-ref'

const MIN_BANNER_WIDTH = 1600
const ACCEPTED_FORMATS = ['webp', 'png', 'jpg']

// Um banner do slider. Fica dentro da lista do documento "Banners" (banners.ts):
// a ordem no site é a ordem da lista, alterada arrastando os itens no Studio.
export const slide = defineType({
  name: 'slide',
  title: 'Banner',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'image',
      title: 'Imagem',
      type: 'image',
      description:
        'PNG ou JPG de até 15 MB, na proporção 4:3, de preferência com 1600 × 1200 px. A imagem é convertida para WebP antes de subir.',
      // Sem `accept`: o arquivo que sobe já é WebP e seria recusado por um accept de PNG/JPG.
      options: { hotspot: true },
      validation: (rule) => [
        rule.required().error('Escolha uma imagem.'),
        rule.custom((value) => {
          const info = parseImageRef(value?.asset?._ref)
          if (info && !ACCEPTED_FORMATS.includes(info.format)) {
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
      title: 'Descrição da imagem (opcional)',
      type: 'string',
      description:
        'Recomendado: descreva o que o banner mostra e o texto escrito nele. É lido por quem usa leitor de tela.',
    }),
    defineField({
      name: 'link',
      title: 'Link (opcional)',
      type: 'url',
      description: 'Para onde o banner leva ao ser clicado.',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'], allowRelative: true }),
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
      title: 'Início (opcional)',
      type: 'datetime',
      description: 'O banner só aparece a partir desta data.',
    }),
    defineField({
      name: 'endDate',
      title: 'Fim (opcional)',
      type: 'datetime',
      description: 'O banner sai do ar nesta data.',
      validation: (rule) =>
        rule.custom((endDate, context) => {
          const startDate = (context.parent as { startDate?: string } | undefined)?.startDate
          if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
            return 'O fim precisa ser depois do início.'
          }
          return true
        }),
    }),
  ],
  preview: {
    select: {
      alt: 'alt',
      media: 'image',
      active: 'active',
      startDate: 'startDate',
      endDate: 'endDate',
      filename: 'image.asset.originalFilename',
    },
    prepare({ alt, media, active, startDate, endDate, filename }) {
      const now = new Date()
      const status =
        active === false
          ? 'Desativado'
          : endDate && new Date(endDate) <= now
            ? 'Encerrado'
            : startDate && new Date(startDate) > now
              ? 'Agendado'
              : 'No ar'
      return {
        title: alt || filename || 'Banner sem descrição',
        subtitle: status,
        media,
      }
    },
  },
})
