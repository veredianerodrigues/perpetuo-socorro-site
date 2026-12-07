import 'server-only'

import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

// Cliente de escrita, usado só no servidor (sync do Instagram e scripts).
// O import de 'server-only' faz o build falhar se este arquivo chegar ao navegador.
export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: 'raw',
  token: process.env.SANITY_API_WRITE_TOKEN,
})
