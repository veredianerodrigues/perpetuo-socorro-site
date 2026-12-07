import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'

import { dataset, projectId } from '../env'

const builder = createImageUrlBuilder({ projectId, dataset })

// Monta a URL no CDN do Sanity respeitando crop e hotspot definidos no Studio.
// O redimensionamento para cada tela fica com o next/image (cache na Hostinger).
export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}
