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
  const address = settings?.address?.trim() || null
  const links: HeaderLink[] = (settings?.links ?? []).flatMap((link) =>
    link.label && link.url ? [{ key: link._key, label: link.label, url: link.url }] : [],
  )

  const logoSrc = settings?.logo?.asset
    ? urlFor(settings.logo).height(LOGO_HEIGHT * 3).url()
    : '/brasao-50-anos.webp'
  const logoAlt = settings?.logo?.alt || 'Brasão do Jubileu de Ouro da paróquia'

  return (
    <header className="relative bg-azul-700 text-creme-50">
      {/* Barra superior: endereço (campo Endereço do Sanity), pequeno, com um filete discreto abaixo. */}
      {address && (
        <div className="border-b border-azul-500">
          <p className="tipo-sobretitulo mx-auto max-w-6xl px-espaco-3 py-espaco-2 text-creme-50 md:px-espaco-4">
            {address}
          </p>
        </div>
      )}

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-espaco-3 px-espaco-3 py-espaco-2 md:px-espaco-4">
        <a
          href="#inicio"
          aria-label={`${title}: voltar ao início`}
          className="flex min-h-11 items-center rounded-raio-md focus-visible:outline-ouro-300"
        >
          {/* Logo sem fundo: usar a versão transparente do brasão, sem caixa branca atrás. */}
          <span className="shrink-0 rounded-raio-md p-espaco-1">
            <Image
              src={logoSrc}
              alt={logoAlt}
              width={Math.round(LOGO_HEIGHT * LOGO_RATIO)}
              height={LOGO_HEIGHT}
              preload
              className="h-12.5 w-auto md:h-14"
            />
          </span>
        </a>

        {links.length > 0 && (
          <>
            <nav aria-label="Principal" className="hidden lg:block">
              {/* Navegação em pílula (design system, Padrões). */}
              <ul className="flex items-center gap-espaco-1 rounded-raio-arco bg-azul-900 p-espaco-1">
                {links.map((link) => (
                  <li key={link.key}>
                    <a
                      href={link.url}
                      className="tipo-botao inline-flex min-h-11 items-center rounded-raio-arco px-espaco-4 transition-colors hover:bg-ouro-500 hover:text-azul-900 focus-visible:outline-ouro-300 motion-reduce:transition-none"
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
