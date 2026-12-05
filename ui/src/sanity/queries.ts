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

export const PROJECTS_QUERY = defineQuery(`
  *[_type == "project" && defined(slug.current)] | order(order asc){
    _id,
    title,
    "slug": slug.current,
    "featured": featured != false,
    roles,
    tags,
    colour,
    tone,
    description,
    caption,
    credits[]{role, name},
    "cover": cover{
      alt,
      hotspot,
      "src": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    },
    "gallery": gallery[]{
      alt,
      hotspot,
      "src": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    },
    subProjectsLabel,
    "subProjects": subProjects[]{
      title,
      "slug": slug.current,
      colour,
      tone,
      tags,
      description,
      credits[]{role, name},
      "video": video.asset->url,
      links[]{label, url},
      "gallery": gallery[]{
        alt,
        hotspot,
        "src": asset->url,
        "width": asset->metadata.dimensions.width,
        "height": asset->metadata.dimensions.height
      },
      "image": image{
        alt,
        hotspot,
        "src": asset->url,
        "width": asset->metadata.dimensions.width,
        "height": asset->metadata.dimensions.height
      }
    }
  }
`);

export const ABOUT_QUERY = defineQuery(`
  *[_id == "about"][0]{
    bio,
    specialties,
    interests,
    email,
    instagramHandle,
    instagramUrl,
    "portrait": portrait{
      alt,
      hotspot,
      "src": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    }
  }
`);
