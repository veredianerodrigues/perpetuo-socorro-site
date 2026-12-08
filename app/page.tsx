import type { Metadata } from 'next'

import { Header } from '@/components/header'
import { BANNER_HEIGHT, BANNER_WIDTH } from '@/components/banner-size'
import { HeroSlider, type HeroSlide } from '@/components/hero-slider'
import { InstagramFeed } from '@/components/instagram-feed'
import { PageIntro } from '@/components/page-intro'
import { SiteFooter } from '@/components/site-footer'
import { getActiveSlides, getInstagramPosts, getSettings } from '@/sanity/lib/fetch'
import { urlFor } from '@/sanity/lib/image'

const FALLBACK_TITLE = 'Paróquia Nossa Senhora do Perpétuo Socorro'
// Sobretítulo da abertura: a arquidiocese, com link para o site oficial.
const INTRO_EYEBROW = 'Arquidiocese de Cascavel'
const INTRO_EYEBROW_URL = 'https://arquicascavel.org.br/'
const FALLBACK_DESCRIPTION =
  'Paróquia Nossa Senhora do Perpétuo Socorro, Cascavel (PR). Horários, avisos e novidades.'

export async function generateMetadata(): Promise<Metadata> {
  const [settings, slides] = await Promise.all([getSettings(), getActiveSlides()])
  const title = settings?.title || FALLBACK_TITLE
  const description = settings?.description || FALLBACK_DESCRIPTION
  const first = slides?.[0]

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'pt_BR',
      // Open Graph com o primeiro banner no ar, em 1200 × 630.
      images: first?.image?.asset
        ? [
            {
              url: urlFor(first.image).width(1200).height(630).fit('crop').url(),
              width: 1200,
              height: 630,
              alt: first.alt || title,
            },
          ]
        : undefined,
    },
  }
}

export default async function Home() {
  const [settings, slides, posts] = await Promise.all([
    getSettings(),
    getActiveSlides(),
    getInstagramPosts(),
  ])

  const title = settings?.title || FALLBACK_TITLE
  const handle = settings?.instagramHandle || null

  // Uma única URL por banner, já recortada pelo hotspot do Studio. O next/image
  // gera os tamanhos menores a partir dela e guarda em cache na Hostinger.
  const heroSlides: HeroSlide[] = (slides ?? []).flatMap((slide) =>
    slide.image?.asset
      ? [
          {
            id: slide._key,
            alt: slide.alt || '',
            link: slide.link || null,
            src: urlFor(slide.image).width(BANNER_WIDTH).height(BANNER_HEIGHT).fit('crop').url(),
            lqip: slide.image.lqip || null,
          },
        ]
      : [],
  )

  return (
    <>
      <Header settings={settings} fallbackTitle={FALLBACK_TITLE} />
      <main id="inicio" className="flex-1">
        <PageIntro
          title={title}
          eyebrow={INTRO_EYEBROW}
          eyebrowUrl={INTRO_EYEBROW_URL}
          description={settings?.description || null}
        />
        <HeroSlider slides={heroSlides} />
        <InstagramFeed posts={posts} handle={handle} />
      </main>
      <SiteFooter title={title} handle={handle} />
    </>
  )
}
