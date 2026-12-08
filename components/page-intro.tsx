type PageIntroProps = {
  title: string
  eyebrow?: string | null
  eyebrowUrl?: string | null
  description?: string | null
}

// Abertura da página: sobretítulo, título hero e uma linha de apoio (design system, Aplicação).
export function PageIntro({ title, eyebrow, eyebrowUrl, description }: PageIntroProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-espaco-3 pt-espaco-5 md:px-espaco-4 md:pt-espaco-6">
      <div className="flex max-w-3xl flex-col gap-espaco-2">
        {eyebrow &&
          (eyebrowUrl ? (
            <a
              href={eyebrowUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tipo-sobretitulo inline-flex min-h-11 items-center self-start text-ouro-700 decoration-ouro-700 underline-offset-4 hover:underline"
            >
              {eyebrow}
              <span className="sr-only">(site oficial, abre em nova aba)</span>
            </a>
          ) : (
            <p className="tipo-sobretitulo text-ouro-700">{eyebrow}</p>
          ))}
        <h1 className="tipo-display text-balance text-azul-700 lg:tipo-hero">{title}</h1>
        {description && <p className="tipo-corpo max-w-xl text-texto-suave">{description}</p>}
      </div>
    </section>
  )
}
