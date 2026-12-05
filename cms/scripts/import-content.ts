/**
 * Loads the site's seed content (ui/src/content/site.ts) and its photos into Sanity.
 *
 * Run from the cms folder, signed in to Sanity:
 *   npx sanity exec scripts/import-content.ts --with-user-token
 *
 * Safe to run more than once: documents use fixed IDs and are replaced, and Sanity
 * de-duplicates uploaded images. Running it again overwrites edits made in the Studio.
 */
import {createReadStream} from 'node:fs'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {seedAbout, seedProjects, type Img, type SubProject} from '../../ui/src/content/site'

const client = getCliClient({apiVersion: '2026-12-04'})
const publicDir = resolve(import.meta.dirname, '../../ui/public')

const uploaded = new Map<string, string>()

async function imageField(img: Img) {
  let assetId = uploaded.get(img.src)
  if (!assetId) {
    const asset = await client.assets.upload('image', createReadStream(resolve(publicDir, `.${img.src}`)), {
      // Sub-project photos are numbered per folder (haven/kapital/04.jpg), so name them by path.
      filename: img.src.replace(/^\/images\/work\//, '').replace(/\//g, '-') || basename(img.src),
    })
    assetId = asset._id
    uploaded.set(img.src, assetId)
    console.log(`  uploaded ${img.src}`)
  }
  return {
    _type: 'imageWithAlt',
    asset: {_type: 'reference', _ref: assetId},
    alt: img.alt,
  }
}

const key = (prefix: string, i: number) => `${prefix}${i}`

/** Uploads one photo at a time: Sanity refuses too many uploads in flight at once. */
async function galleryField(images: Img[]) {
  const items = []
  for (const [i, g] of images.entries()) items.push({_key: key('img', i), ...(await imageField(g))})
  return items
}

async function subProjectsField(items: SubProject[]) {
  const out = []
  for (const [j, s] of items.entries()) {
    out.push({
      _key: key('sub', j),
      _type: 'subProject',
      title: s.title,
      slug: s.slug ? {_type: 'slug', current: s.slug} : undefined,
      colour: s.colour,
      tone: s.tone,
      image: await imageField(s.image),
      tags: s.tags,
      description: s.description?.join('\n\n'),
      credits: s.credits?.map((c, k) => ({_key: key('credit', k), _type: 'credit', ...c})),
      gallery: s.gallery ? await galleryField(s.gallery) : undefined,
    })
  }
  return out
}

async function main() {
  const tx = client.transaction()

  for (const [i, p] of seedProjects.entries()) {
    console.log(`Project ${p.title}`)
    tx.createOrReplace({
      _id: `project-${p.slug}`,
      _type: 'project',
      title: p.title,
      slug: {_type: 'slug', current: p.slug},
      order: i + 1,
      roles: p.roles,
      colour: p.colour,
      tone: p.tone,
      cover: await imageField(p.cover),
      tags: p.tags,
      description: p.description?.join('\n\n'),
      credits: p.credits?.map((c, j) => ({_key: key('credit', j), _type: 'credit', ...c})),
      gallery: await galleryField(p.gallery),
      caption: p.caption,
      subProjectsLabel: p.subProjects?.label,
      subProjects: p.subProjects ? await subProjectsField(p.subProjects.items) : undefined,
    })
  }

  console.log('About & contact')
  tx.createOrReplace({
    _id: 'about',
    _type: 'about',
    bio: seedAbout.bio,
    portrait: seedAbout.portrait ? await imageField(seedAbout.portrait) : undefined,
    specialties: seedAbout.specialties,
    interests: seedAbout.interests,
    email: seedAbout.email,
    instagramHandle: seedAbout.instagram?.handle,
    instagramUrl: seedAbout.instagram?.url,
  })

  const result = await tx.commit()
  console.log(`Done: ${result.results.length} documents written.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
