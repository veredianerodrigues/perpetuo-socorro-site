// Uso único: apaga documentos do tipo antigo "slide" (antes de os banners virarem uma
// lista no documento "banners"). Eles não aparecem mais no Studio nem no site.
//
//   npm run cleanup-legacy-slides

import { createClient } from '@sanity/client'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const token = process.env.SANITY_API_WRITE_TOKEN

if (!projectId || !dataset || !token) {
  console.error('Faltam variáveis do Sanity no .env.local (inclusive SANITY_API_WRITE_TOKEN).')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2026-02-01', useCdn: false })

// Inclui rascunhos (drafts.*) do tipo antigo.
const ids = await client.fetch('*[_type == "slide"]._id', {}, { perspective: 'raw' })
if (ids.length === 0) {
  console.log('Nenhum documento do tipo antigo "slide". Nada a fazer.')
  process.exit(0)
}

const transaction = client.transaction()
for (const id of ids) transaction.delete(id)
await transaction.commit()
console.log(`Apagados ${ids.length} documento(s) do tipo antigo "slide": ${ids.join(', ')}`)
