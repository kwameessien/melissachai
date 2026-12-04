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
import {seedAbout, seedProjects, type Img} from '../../ui/src/content/site'

const client = getCliClient({apiVersion: '2026-12-04'})
const publicDir = resolve(import.meta.dirname, '../../ui/public')

const uploaded = new Map<string, string>()

async function imageField(img: Img) {
  let assetId = uploaded.get(img.src)
  if (!assetId) {
    const asset = await client.assets.upload('image', createReadStream(resolve(publicDir, `.${img.src}`)), {
      filename: basename(img.src),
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
      gallery: await Promise.all(
        p.gallery.map(async (g, j) => ({_key: key('img', j), ...(await imageField(g))})),
      ),
      caption: p.caption,
      subProjectsLabel: p.subProjects?.label,
      subProjects: p.subProjects
        ? await Promise.all(
            p.subProjects.items.map(async (s, j) => ({
              _key: key('sub', j),
              _type: 'subProject',
              title: s.title,
              colour: s.colour,
              tone: s.tone,
              image: await imageField(s.image),
            })),
          )
        : undefined,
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
