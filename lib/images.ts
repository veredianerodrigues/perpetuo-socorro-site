import 'server-only'

import sharp from 'sharp'

const DOWNLOAD_TIMEOUT_MS = 20_000
const MAX_SIZE = 1080
const WEBP_QUALITY = 75

/** Baixa a imagem do Instagram (a URL expira, então o download é imediato). */
export async function downloadImage(url: string): Promise<Buffer> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    cache: 'no-store',
  })
  if (!response.ok) {
    throw new Error(`Download da imagem falhou (HTTP ${response.status})`)
  }
  return Buffer.from(await response.arrayBuffer())
}

/** No máximo 1080 px, WebP ~75. O sharp remove os metadados (EXIF) por padrão. */
export async function toFeedWebp(input: Buffer): Promise<Buffer> {
  return sharp(input)
    .rotate()
    .resize({ width: MAX_SIZE, height: MAX_SIZE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer()
}
