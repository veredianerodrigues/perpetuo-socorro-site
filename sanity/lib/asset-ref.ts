// Lê largura, altura e formato direto do _ref de um asset de imagem do Sanity,
// sem consultar a API. Formato do ref: image-<hash>-<largura>x<altura>-<extensão>
// Ex.: image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-webp

export type ImageRefInfo = {
  width: number
  height: number
  format: string
}

const IMAGE_REF = /^image-[a-zA-Z0-9]+-(\d+)x(\d+)-([a-z0-9]+)$/

export function parseImageRef(ref: string | undefined): ImageRefInfo | null {
  if (!ref) return null
  const match = IMAGE_REF.exec(ref)
  if (!match) return null
  return {
    width: Number(match[1]),
    height: Number(match[2]),
    format: match[3],
  }
}
