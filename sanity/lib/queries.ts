import { defineQuery } from 'next-sanity'

export const SETTINGS_QUERY = defineQuery(`
  *[_id == "siteSettings"][0]{
    title,
    address,
    description,
    logo{ asset, alt },
    links[]{ _key, label, url },
    instagramHandle
  }
`)

// Na ordem da lista do Studio; só os ativos e dentro do período (início e fim são opcionais).
export const ACTIVE_SLIDES_QUERY = defineQuery(`
  *[_id == "banners"][0].slides[
    active != false
    && defined(image.asset)
    && (!defined(startDate) || startDate <= now())
    && (!defined(endDate) || endDate > now())
  ]{
    _key,
    alt,
    link,
    image{
      asset,
      crop,
      hotspot,
      "lqip": asset->metadata.lqip
    }
  }
`)

export const INSTAGRAM_POSTS_QUERY = defineQuery(`
  *[_type == "instagramPost" && defined(image.asset)] | order(timestamp desc)[0...12]{
    _id,
    caption,
    mediaType,
    permalink,
    timestamp,
    image{
      asset,
      "lqip": asset->metadata.lqip
    }
  }
`)
