import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `output: 'standalone'` fica desligado até confirmar como a Hostinger inicia o app
  // `next` (ver Etapa 1 do plano). Com standalone, `next start` não serve o build.
  cacheComponents: true,
  images: {
    // Imagens do Sanity (banners e posts do Instagram gravados pelo sync).
    // `search` omitido de propósito: as URLs do Sanity usam query string (?w=, ?fit=...).
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
    // Cada tamanho sai do Sanity uma vez e fica 30 dias em cache na Hostinger.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
