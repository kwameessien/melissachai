import {defineQuery} from "next-sanity";

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_id == "siteSettings"][0]{
    title,
    tagline
  }
`);

export const PAGES_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current)] | order(title asc){
    _id,
    title,
    "slug": slug.current
  }
`);

export const PAGE_QUERY = defineQuery(`
  *[_type == "page" && slug.current == $slug][0]{
    _id,
    title,
    body
  }
`);
