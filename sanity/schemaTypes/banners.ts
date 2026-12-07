import { ImagesIcon } from '@sanity/icons/Images'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { BatchUploadArrayInput } from '../components/batch-upload-array-input'

// Singleton com _id "banners": a lista de banners do slider, na ordem do site.
export const banners = defineType({
  name: 'banners',
  title: 'Banners',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({
      name: 'slides',
      title: 'Banners',
      type: 'array',
      description:
        'Arraste pela alça para mudar a ordem. O primeiro da lista é o primeiro do site. Use "Enviar várias imagens" para criar vários banners de uma vez.',
      of: [defineArrayMember({ type: 'slide' })],
      components: { input: BatchUploadArrayInput },
    }),
  ],
  preview: {
    select: { slides: 'slides' },
    prepare: ({ slides }) => ({
      title: 'Banners',
      subtitle: `${Array.isArray(slides) ? slides.length : 0} banner(s)`,
    }),
  },
})
