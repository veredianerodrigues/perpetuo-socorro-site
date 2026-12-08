// Configuração em JavaScript (não .ts) de propósito: o servidor de build da Hostinger
// tem glibc antiga para o SWC nativo do Next 16, que cai para o SWC em WASM. Nesse modo
// o Next não consegue transpilar um next.config.ts. Pelo mesmo motivo o build usa
// webpack (`next build --webpack`), porque o Turbopack só roda com o binário nativo.
// O Tailwind é processado pelo PostCSS (postcss.config.mjs), que vale para os dois.

/** @type {import('next').NextConfig} */
const nextConfig = {
  // `output: 'standalone'` fica desligado: o app type `next` da Hostinger roda `next start`.
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Imagens do Sanity (banners e posts do Instagram gravados pelo sync).
    // `search` omitido de propósito: as URLs do Sanity usam query string (?w=, ?fit=...).
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
    // Cada tamanho sai do Sanity uma vez e fica 30 dias em cache na Hostinger.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  // `next dev` usa Turbopack (local, com SWC nativo); o build na Hostinger usa webpack
  // (`next build --webpack`) por causa do glibc antigo. A config abaixo existe só para o
  // webpack; declarar `turbopack` evita o erro de "webpack config sem turbopack config"
  // e fixa a raiz do projeto (há um package-lock.json perdido em C:\Users\supero).
  turbopack: {
    root: import.meta.dirname,
  },
  webpack(config) {
    // O Sanity Studio lê `React.captureOwnerStack`, que o React só exporta em
    // desenvolvimento (o Sanity checa se existe antes de usar). O Next faz o webpack
    // tratar export ausente como erro; aqui vira aviso. O Turbopack já não reclama.
    config.module.strictExportPresence = false
    // Pacotes ESM puros (como o sanity) são `javascript/esm`, que é estrito por padrão.
    const parser = config.module.parser ?? {}
    for (const type of ['javascript', 'javascript/auto', 'javascript/esm']) {
      parser[type] = { ...parser[type], exportsPresence: 'warn' }
    }
    config.module.parser = parser
    return config
  },
}

export default nextConfig
