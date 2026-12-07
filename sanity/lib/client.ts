import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

// Cliente de leitura, sem token: só enxerga documentos publicados e públicos.
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
})
