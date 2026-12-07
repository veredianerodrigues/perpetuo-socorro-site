type SiteFooterProps = {
  title: string
  handle: string | null
}

export function SiteFooter({ title, handle }: SiteFooterProps) {
  return (
    <footer className="mt-auto bg-azul-900 text-creme-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-espaco-2 px-espaco-3 py-espaco-5 md:flex-row md:items-center md:justify-between md:px-espaco-4">
        <p className="tipo-pequeno">
          <span className="font-display">{title}</span>
        </p>
        {handle && (
          <a
            href={`https://www.instagram.com/${handle}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="tipo-pequeno inline-flex min-h-11 items-center text-ouro-300 underline-offset-4 hover:underline focus-visible:outline-ouro-300"
          >
            @{handle} no Instagram
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
      </div>
    </footer>
  )
}
