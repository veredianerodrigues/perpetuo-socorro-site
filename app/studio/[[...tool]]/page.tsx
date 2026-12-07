// Sanity Studio embutido em /studio.
// Não usar `export const dynamic`: com cacheComponents ativado, essa opção de segmento não é aceita.

import { NextStudio } from 'next-sanity/studio'

import config from '../../../sanity.config'

export { metadata, viewport } from 'next-sanity/studio'

export default function StudioPage() {
  return <NextStudio config={config} />
}
