'use client'

import { Menu, X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'

export type HeaderLink = { key: string; label: string; url: string }

export function MobileMenu({ links }: { links: HeaderLink[] }) {
  const [open, setOpen] = useState(false)
  const menuId = useId()

  // Esc fecha o menu.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const Icon = open ? X : Menu

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center rounded-raio-md focus-visible:outline-ouro-300"
      >
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
        <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
      </button>

      <nav
        id={menuId}
        aria-label="Principal"
        hidden={!open}
        className="absolute inset-x-0 top-full z-20 border-t border-azul-500 bg-azul-700 shadow-cartao"
      >
        <ul className="mx-auto flex max-w-6xl flex-col px-espaco-3 py-espaco-2">
          {links.map((link) => (
            <li key={link.key}>
              <a
                href={link.url}
                onClick={() => setOpen(false)}
                className="tipo-botao flex min-h-11 items-center rounded-raio-md px-espaco-2 decoration-ouro-500 decoration-2 underline-offset-8 hover:underline focus-visible:outline-ouro-300"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
