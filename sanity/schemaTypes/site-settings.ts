import { CogIcon } from '@sanity/icons/Cog'
import { defineArrayMember, defineField, defineType } from 'sanity'

// Singleton: um único documento com _id "siteSettings" (ver sanity/structure.ts).
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configurações do site',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Nome da paróquia',
      type: 'string',
      description: 'Aparece como título principal da página. Ex.: Paróquia Nossa Senhora do Perpétuo Socorro',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'address',
      title: 'Endereço',
      type: 'string',
      description: 'Aparece na barra fina no topo do site. Ex.: Rua Pio XII, 1161 – Bairro Neva, Cascavel – PR',
    }),
    defineField({
      name: 'logo',
      type: 'image',
      description: 'Use o brasão com fundo transparente (PNG). Ele aparece no cabeçalho, sem fundo.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          initialValue: 'Brasão da Paróquia Perpétuo Socorro',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'description',
      title: 'Descrição',
      type: 'text',
      rows: 3,
      description: 'Aparece só no Google e quando o link do site é compartilhado (não aparece na página).',
      validation: (rule) =>
        rule.max(160).warning('Até 160 caracteres para não ser cortada no Google.'),
    }),
    defineField({
      name: 'links',
      title: 'Links do cabeçalho',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'headerLink',
          title: 'Link',
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Texto',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Endereço',
              type: 'url',
              description: 'Ex.: https://wa.me/55..., mailto:..., tel:... ou #horarios',
              validation: (rule) =>
                rule.required().uri({
                  scheme: ['http', 'https', 'mailto', 'tel'],
                  allowRelative: true,
                }),
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'url' } },
        }),
      ],
      validation: (rule) => rule.max(6).warning('Mais de 6 links pesa no menu do celular.'),
    }),
    defineField({
      name: 'instagramHandle',
      title: 'Usuário do Instagram',
      type: 'string',
      description: 'Sem o @. Usado no link "Ver no Instagram".',
      validation: (rule) =>
        rule.regex(/^[A-Za-z0-9._]{1,30}$/, { name: 'usuário do Instagram' }).error(
          'Só letras, números, ponto e sublinhado, sem o @.',
        ),
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Configurações do site' }),
  },
})
