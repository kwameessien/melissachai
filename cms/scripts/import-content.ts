/**
 * Loads the site's seed content (ui/src/content/site.ts) and its photos into Sanity.
 *
 * Run from the cms folder, signed in to Sanity:
 *   npx sanity exec scripts/import-content.ts --with-user-token
 *
 * To write only some projects, leaving the rest and About untouched:
 *   npx sanity exec scripts/import-content.ts --with-user-token -- --only musicvideos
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

/** Uploads a video from ui/public (e.g. /videos/musicvideos/afterglow.mp4) as a file asset. */
async function videoField(src: string) {
  let assetId = uploaded.get(src)
  if (!assetId) {
    const asset = await client.assets.upload('file', createReadStream(resolve(publicDir, `.${src}`)), {
      filename: src.replace(/^\/videos\//, '').replace(/\//g, '-'),
      contentType: 'video/mp4',
    })
    assetId = asset._id
    uploaded.set(src, assetId)
    console.log(`  uploaded ${src}`)
  }
  return {_type: 'file', asset: {_type: 'reference', _ref: assetId}}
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
      links: s.links?.map((l, k) => ({_key: key('link', k), _type: 'link', ...l})),
      video: s.video ? await videoField(s.video) : undefined,
      gallery: s.gallery ? await galleryField(s.gallery) : undefined,
    })
  }
  return out
}

/** `--only <slug>[,<slug>]` writes just those projects and leaves every other document alone. */
function onlySlugs(): Set<string> | null {
  const i = process.argv.indexOf('--only')
  if (i === -1) return null
  const slugs = new Set((process.argv[i + 1] ?? '').split(',').filter(Boolean))
  const unknown = [...slugs].filter((s) => !seedProjects.some((p) => p.slug === s))
  if (slugs.size === 0 || unknown.length > 0) {
    throw new Error(`--only needs project slugs from site.ts; unknown: ${unknown.join(', ') || '(none given)'}`)
  }
  return slugs
}

async function main() {
  const only = onlySlugs()
  const tx = client.transaction()

  for (const [i, p] of seedProjects.entries()) {
    if (only && !only.has(p.slug)) continue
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

  if (only) {
    const result = await tx.commit()
    console.log(`Done: ${result.results.length} documents written.`)
    return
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
