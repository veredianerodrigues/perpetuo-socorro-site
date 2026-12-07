// Grava o token de longa duração do Instagram no documento secrets.instagram do Sanity.
// Use na primeira configuração e sempre que precisar trocar o token manualmente.
//
//   npm run seed-token
//
// O token é pedido no terminal (não fica no histórico do shell nem em arquivo).
// Precisa de NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET e
// SANITY_API_WRITE_TOKEN no .env.local.

import { createInterface } from 'node:readline/promises'

import { createClient } from '@sanity/client'

const SECRETS_ID = 'secrets.instagram'
const STATUS_ID = 'syncStatus'
// Tokens de longa duração da Meta valem 60 dias; o cron renova a cada 24 h.
const TOKEN_LIFETIME_MS = 60 * 24 * 60 * 60 * 1000

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const writeToken = process.env.SANITY_API_WRITE_TOKEN

if (!projectId || !dataset || !writeToken) {
  console.error(
    'Faltam variáveis no .env.local: NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET e SANITY_API_WRITE_TOKEN.',
  )
  process.exit(1)
}

const config = { projectId, dataset, apiVersion: '2026-02-01', useCdn: false }
const client = createClient({ ...config, token: writeToken })
const anonymous = createClient(config)

const rl = createInterface({ input: process.stdin, output: process.stdout })
const igToken = (await rl.question('Cole o token de longa duração do Instagram e tecle Enter: ')).trim()
rl.close()

if (!igToken) {
  console.error('Nenhum token informado.')
  process.exit(1)
}

// 1. Confere o token na API do Instagram antes de gravar.
const meUrl = new URL('https://graph.instagram.com/me')
meUrl.searchParams.set('fields', 'user_id,username')
meUrl.searchParams.set('access_token', igToken)
const meResponse = await fetch(meUrl, { signal: AbortSignal.timeout(10_000) })
const me = await meResponse.json().catch(() => null)
if (!meResponse.ok) {
  console.error(`O Instagram recusou o token: ${me?.error?.message ?? meResponse.statusText}`)
  process.exit(1)
}
console.log(`Token válido para a conta @${me.username}.`)

// 2. Grava o token e as datas.
const now = new Date()
const expiresAt = new Date(now.getTime() + TOKEN_LIFETIME_MS).toISOString()
await client.createOrReplace({
  _id: SECRETS_ID,
  _type: 'instagramSecrets',
  accessToken: igToken,
  refreshedAt: now.toISOString(),
  expiresAt,
})
console.log(`Token gravado em ${SECRETS_ID}. Expira por volta de ${expiresAt.slice(0, 10)}.`)

// 3. Copia a data de expiração para o syncStatus (aviso no Studio) e zera a lista
//    sincronizada, para o próximo cron fazer um sync completo.
await client.createIfNotExists({ _id: STATUS_ID, _type: 'syncStatus', consecutiveFailures: 0 })
await client.patch(STATUS_ID).set({ tokenExpiresAt: expiresAt }).unset(['syncedIds']).commit()

// 4. Confere que o token não aparece em consulta anônima (ids com ponto são privados).
const leaked = await anonymous.fetch('*[_id == $id]{_id}', { id: SECRETS_ID })
if (leaked.length > 0) {
  console.error(
    `ATENÇÃO: ${SECRETS_ID} aparece em consulta anônima. Revogue este token no painel da Meta e revise o dataset.`,
  )
  process.exit(1)
}
console.log(`Conferido: ${SECRETS_ID} não aparece em consulta anônima.`)
