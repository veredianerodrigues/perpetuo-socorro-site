// Conversão de imagem no navegador, antes do upload para o Sanity.
// Redimensiona para no máximo MAX_WIDTH de largura e converte para WebP.

export const ACCEPTED_TYPES = ['image/png', 'image/jpeg']
export const MAX_INPUT_BYTES = 15 * 1024 * 1024
export const MAX_WIDTH = 2400
const WEBP_QUALITY = 0.8
const JPEG_FALLBACK_QUALITY = 0.85

export type ConvertedImage = {
  file: File
  width: number
  height: number
  originalBytes: number
}

export class ImageInputError extends Error {}

export function checkInputFile(file: File): void {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new ImageInputError('Envie um arquivo PNG ou JPG.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageInputError(
      `O arquivo tem ${formatBytes(file.size)}. O limite é ${formatBytes(MAX_INPUT_BYTES)}.`,
    )
  }
}

export async function convertImage(file: File): Promise<ConvertedImage> {
  checkInputFile(file)

  // imageOrientation: 'from-image' aplica a rotação do EXIF (fotos de celular).
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_WIDTH / bitmap.width)
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('O navegador não conseguiu processar a imagem.')
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  // O Safari antigo não gera WebP pelo canvas e devolve PNG. Nesse caso, usa JPG.
  let blob = await toBlob(canvas, 'image/webp', WEBP_QUALITY)
  if (blob.type !== 'image/webp') {
    blob = await toBlob(canvas, 'image/jpeg', JPEG_FALLBACK_QUALITY)
  }

  const extension = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'imagem'
  const converted = new File([blob], `${baseName}.${extension}`, { type: blob.type })

  return { file: converted, width, height, originalBytes: file.size }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Falha ao converter a imagem.'))),
      type,
      quality,
    )
  })
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
  return `${Math.round(bytes / 1024)} KB`
}
