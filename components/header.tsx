import Image from 'next/image'

import { urlFor } from '@/sanity/lib/image'
import type { SETTINGS_QUERY_RESULT } from '@/sanity.types'

import { MobileMenu, type HeaderLink } from './mobile-menu'

// Proporção do brasão (public/brasao-50-anos.webp, 973 × 1217).
const LOGO_RATIO = 973 / 1217
const LOGO_HEIGHT = 56

type HeaderProps = {
  settings: SETTINGS_QUERY_RESULT
  fallbackTitle: string
}

export function Header({ settings, fallbackTitle }: HeaderProps) {
  const title = settings?.title || fallbackTitle
  const links: HeaderLink[] = (settings?.links ?? []).flatMap((link) =>
    link.label && link.url ? [{ key: link._key, label: link.label, url: link.url }] : [],
  )

  const logoSrc = settings?.logo?.asset
    ? urlFor(settings.logo).height(LOGO_HEIGHT * 3).url()
    : '/brasao-50-anos.webp'
  const logoAlt = settings?.logo?.alt || 'Brasão do Jubileu de Ouro da paróquia'

  return (
    <header className="relative bg-azul-700 text-creme-50">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-espaco-3 px-espaco-3 py-espaco-2 md:px-espaco-4">
        <a
          href="#inicio"
          className="flex min-h-11 items-center gap-espaco-3 rounded-raio-md focus-visible:outline-ouro-300"
        >
          {/* O brasão tem fundo branco: vai sobre uma área clara, nunca direto no azul. */}
          <span className="shrink-0 rounded-raio-md bg-branco p-espaco-1">
            <Image
              src={logoSrc}
              alt={logoAlt}
              width={Math.round(LOGO_HEIGHT * LOGO_RATIO)}
              height={LOGO_HEIGHT}
              preload
              className="h-12.5 w-auto md:h-14"
            />
          </span>
          <span className="tipo-titulo-3">
            <span className="font-display">{title}</span>
          </span>
        </a>

        {links.length > 0 && (
          <>
            <nav aria-label="Principal" className="hidden lg:block">
              <ul className="flex items-center gap-espaco-4">
                {links.map((link) => (
                  <li key={link.key}>
                    <a
                      href={link.url}
                      className="tipo-botao inline-flex min-h-11 items-center decoration-ouro-500 decoration-2 underline-offset-8 hover:underline focus-visible:outline-ouro-300"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <MobileMenu links={links} />
          </>
        )}
      </div>
    </header>
  )
}
