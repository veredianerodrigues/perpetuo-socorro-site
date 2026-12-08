import { ExternalLink, GalleryHorizontalEnd, Play } from 'lucide-react'
import Image from 'next/image'

import { urlFor } from '@/sanity/lib/image'
import type { INSTAGRAM_POSTS_QUERY_RESULT } from '@/sanity.types'

// O sync grava as imagens com até 1080 px; o feed usa recorte quadrado.
const POST_SIZE = 1080

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Sao_Paulo',
})

type InstagramFeedProps = {
  posts: INSTAGRAM_POSTS_QUERY_RESULT
  handle: string | null
}

export function InstagramFeed({ posts, handle }: InstagramFeedProps) {
  if (posts.length === 0) return null

  const profileUrl = handle ? `https://www.instagram.com/${handle}/` : null

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-titulo"
      className="mx-auto w-full max-w-6xl px-espaco-3 py-espaco-6 md:px-espaco-4"
    >
      {/* Abertura de seção (design system, Padrões). */}
      <div className="mb-espaco-5 flex flex-col items-center gap-espaco-2 text-center">
        <p className="tipo-sobretitulo text-ouro-700">Instagram</p>
        <h2 id="instagram-titulo" className="tipo-titulo-2 text-azul-700 md:tipo-titulo-1">
          Últimas publicações
        </h2>
      </div>

      <ul className="grid grid-cols-2 gap-espaco-2 md:grid-cols-3 md:gap-espaco-4 lg:grid-cols-4">
        {posts.map((post) => {
          if (!post.image?.asset || !post.permalink) return null
          const date = post.timestamp ? dateFormatter.format(new Date(post.timestamp)) : null
          const caption = post.caption?.trim() || null
          const kind =
            post.mediaType === 'VIDEO'
              ? 'Vídeo'
              : post.mediaType === 'CAROUSEL_ALBUM'
                ? 'Carrossel'
                : null

          return (
            <li key={post._id}>
              <a
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-raio-lg bg-branco shadow-cartao"
              >
                <div className="relative aspect-square overflow-hidden bg-azul-100">
                  <Image
                    src={urlFor(post.image).width(POST_SIZE).height(POST_SIZE).fit('crop').url()}
                    alt={caption ? `Post do Instagram: ${truncate(caption, 120)}` : 'Post do Instagram'}
                    fill
                    sizes="(min-width: 1152px) 264px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                    placeholder={post.image.lqip ? 'blur' : 'empty'}
                    blurDataURL={post.image.lqip ?? undefined}
                    className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  {kind && (
                    <span className="absolute right-espaco-2 top-espaco-2 inline-flex size-8 items-center justify-center rounded-raio-arco bg-azul-900/70 text-branco">
                      {kind === 'Vídeo' ? (
                        <Play aria-hidden="true" className="size-4" strokeWidth={2} />
                      ) : (
                        <GalleryHorizontalEnd aria-hidden="true" className="size-4" strokeWidth={2} />
                      )}
                      <span className="sr-only">{kind}</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-espaco-1 p-espaco-3">
                  {date && <p className="tipo-pequeno font-semibold text-ouro-700">{date}</p>}
                  {caption && (
                    <p className="tipo-pequeno line-clamp-2 text-tinta">{caption}</p>
                  )}
                  <span className="sr-only">(abre no Instagram, em nova aba)</span>
                </div>
              </a>
            </li>
          )
        })}
      </ul>

      {profileUrl && (
        <div className="mt-espaco-5 flex justify-center">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tipo-botao inline-flex min-h-11 items-center gap-espaco-2 rounded-raio-arco border border-azul-700 px-espaco-4 text-azul-700 transition-colors hover:bg-azul-700 hover:text-creme-50 motion-reduce:transition-none"
          >
            Ver no Instagram{handle ? ` @${handle}` : ''}
            <ExternalLink aria-hidden="true" className="size-4" strokeWidth={2} />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        </div>
      )}
    </section>
  )
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}
