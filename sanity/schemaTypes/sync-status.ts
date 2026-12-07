import { SyncIcon } from '@sanity/icons/Sync'
import { defineArrayMember, defineField, defineType } from 'sanity'

const FAILURE_ALERT = 3
const TOKEN_ALERT_DAYS = 10
const DAY_MS = 24 * 60 * 60 * 1000

// Singleton com _id "syncStatus", gravado só pelo sync do Instagram.
// Os alertas da Etapa 4.3 aparecem como avisos de validação no Studio.
export const syncStatus = defineType({
  name: 'syncStatus',
  title: 'Status da sincronização',
  type: 'document',
  icon: SyncIcon,
  readOnly: true,
  fields: [
    defineField({ name: 'lastRunAt', title: 'Última execução', type: 'datetime' }),
    defineField({ name: 'lastSuccessAt', title: 'Último sucesso', type: 'datetime' }),
    defineField({
      name: 'consecutiveFailures',
      title: 'Falhas seguidas',
      type: 'number',
      validation: (rule) =>
        rule
          .custom((value) =>
            typeof value === 'number' && value >= FAILURE_ALERT
              ? `O feed do Instagram não atualiza há ${value} execuções seguidas. Veja o último erro abaixo.`
              : true,
          )
          .warning(),
    }),
    defineField({ name: 'lastError', title: 'Último erro', type: 'text', rows: 3 }),
    defineField({
      name: 'tokenExpiresAt',
      title: 'Token do Instagram expira em',
      type: 'datetime',
      description: 'Cópia da data do documento secrets.instagram, para o aviso abaixo.',
      validation: (rule) =>
        rule
          .custom((value) => {
            if (!value) return true
            const days = Math.floor((new Date(value).getTime() - Date.now()) / DAY_MS)
            if (days < 0) return 'O token do Instagram expirou. Siga o passo a passo do README para gerar outro.'
            if (days < TOKEN_ALERT_DAYS) return `O token do Instagram expira em ${days} dia(s).`
            return true
          })
          .warning(),
    }),
    defineField({
      name: 'syncedIds',
      title: 'Posts sincronizados',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      description: 'Ids dos 12 posts da última sincronização completa.',
    }),
    defineField({ name: 'lockUntil', title: 'Trava até', type: 'datetime' }),
  ],
  preview: {
    select: { lastSuccessAt: 'lastSuccessAt', failures: 'consecutiveFailures' },
    prepare({ lastSuccessAt, failures }) {
      const date = lastSuccessAt
        ? new Date(lastSuccessAt).toLocaleString('pt-BR')
        : 'nunca sincronizado'
      return {
        title: 'Status da sincronização',
        subtitle: failures ? `${failures} falha(s) seguida(s)` : `Último sucesso: ${date}`,
      }
    },
  },
})
