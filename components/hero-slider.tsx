'use client'

import Autoplay from 'embla-carousel-autoplay'
import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

// Proporção fixa dos banners. A equipe deve criar as artes em 2400 × 1000 px.
export const BANNER_WIDTH = 2400
export const BANNER_HEIGHT = 1000

const AUTOPLAY_DELAY_MS = 6000

export type HeroSlide = {
  id: string
  alt: string
  link: string | null
  src: string
  lqip: string | null
}

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const multiple = slides.length > 1
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: multiple, active: multiple }, [
    Autoplay({
      delay: AUTOPLAY_DELAY_MS,
      stopOnMouseEnter: true,
      stopOnFocusIn: true,
      stopOnInteraction: false,
      active: multiple,
      // Quem pediu menos movimento no sistema não recebe troca automática.
      breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } },
    }),
  ])

  const [selected, setSelected] = useState(0)
  const [playing, setPlaying] = useState(multiple)

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    const autoplay = emblaApi.plugins().autoplay
    const syncPlaying = () => setPlaying(Boolean(autoplay?.isPlaying()))
    onSelect()
    syncPlaying()
    emblaApi.on('select', onSelect)
    emblaApi.on('autoplay:play', syncPlaying)
    emblaApi.on('autoplay:stop', syncPlaying)
    emblaApi.on('reInit', syncPlaying)
    return () => {
      emblaApi.off('select', onSelect)
      emblaApi.off('autoplay:play', syncPlaying)
      emblaApi.off('autoplay:stop', syncPlaying)
      emblaApi.off('reInit', syncPlaying)
    }
  }, [emblaApi])

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])
  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi])

  // Botão de pausa: exigido quando há troca automática (WCAG 2.2.2).
  const togglePlay = useCallback(() => {
    const autoplay = emblaApi?.plugins().autoplay
    if (!autoplay) return
    if (autoplay.isPlaying()) autoplay.stop()
    else autoplay.play()
  }, [emblaApi])

  if (slides.length === 0) return null

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Avisos da paróquia"
      className="mx-auto w-full max-w-6xl px-espaco-3 pt-espaco-4 md:px-espaco-4 md:pt-espaco-5"
    >
      <div className="relative">
        <div ref={emblaRef} className="overflow-hidden rounded-raio-lg">
          <div className="flex touch-pan-y">
            {slides.map((slide, index) => {
              const image = (
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="(min-width: 1152px) 1104px, 100vw"
                  preload={index === 0}
                  placeholder={slide.lqip ? 'blur' : 'empty'}
                  blurDataURL={slide.lqip ?? undefined}
                  className="object-cover"
                />
              )
              return (
                <div
                  key={slide.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} de ${slides.length}`}
                  aria-hidden={multiple && index !== selected ? true : undefined}
                  className="relative min-w-0 shrink-0 grow-0 basis-full"
                  style={{ aspectRatio: `${BANNER_WIDTH} / ${BANNER_HEIGHT}` }}
                >
                  {slide.link ? (
                    <a
                      href={slide.link}
                      tabIndex={multiple && index !== selected ? -1 : undefined}
                      className="absolute inset-0 focus-visible:-outline-offset-4"
                    >
                      {image}
                    </a>
                  ) : (
                    image
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {multiple && (
          <>
            <ArrowButton side="left" label="Banner anterior" onClick={scrollPrev}>
              <ChevronLeft aria-hidden="true" className="size-6" strokeWidth={1.75} />
            </ArrowButton>
            <ArrowButton side="right" label="Próximo banner" onClick={scrollNext}>
              <ChevronRight aria-hidden="true" className="size-6" strokeWidth={1.75} />
            </ArrowButton>
          </>
        )}
      </div>

      {multiple && (
        <div className="mt-espaco-2 flex items-center justify-center gap-espaco-2">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex size-11 items-center justify-center rounded-raio-arco text-azul-700"
          >
            {playing ? (
              <Pause aria-hidden="true" className="size-5" strokeWidth={1.75} />
            ) : (
              <Play aria-hidden="true" className="size-5" strokeWidth={1.75} />
            )}
            <span className="sr-only">
              {playing ? 'Pausar troca automática dos banners' : 'Retomar troca automática dos banners'}
            </span>
          </button>
          <ol className="flex items-center">
            {slides.map((slide, index) => {
              const active = index === selected
              return (
                <li key={slide.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(index)}
                    aria-current={active ? 'true' : undefined}
                    className="inline-flex h-11 min-w-8 items-center justify-center rounded-raio-arco px-espaco-1"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2.5 rounded-raio-arco border-2 border-azul-700 transition-all ${
                        active ? 'w-7 bg-azul-700' : 'w-2.5 bg-transparent'
                      }`}
                    />
                    <span className="sr-only">Ir para o banner {index + 1}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </section>
  )
}

function ArrowButton({
  side,
  label,
  onClick,
  children,
}: {
  side: 'left' | 'right'
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-raio-arco bg-azul-700 text-creme-50 shadow-cartao hover:bg-azul-500 md:inline-flex ${
        side === 'left' ? 'left-espaco-3' : 'right-espaco-3'
      }`}
    >
      {children}
    </button>
  )
}
