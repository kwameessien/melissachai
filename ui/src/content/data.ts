import type {ABOUT_QUERY_RESULT, PROJECTS_QUERY_RESULT} from "../../sanity.types";
import {cachedSanity} from "@/sanity/live";
import {ABOUT_QUERY, PROJECTS_QUERY} from "@/sanity/queries";
import {
  palette,
  seedAbout,
  seedProjects,
  type About,
  type Credit,
  type Img,
  type Project,
  type SubProject,
  type Tone,
} from "./site";

type SanityImg = {
  alt: string | null;
  hotspot: {x?: number; y?: number} | null;
  src: string | null;
  width: number | null;
  height: number | null;
} | null;

function toImg(image: SanityImg, fallbackAlt: string): Img | null {
  if (!image?.src || !image.width || !image.height) return null;
  const {x, y} = image.hotspot ?? {};
  return {
    src: image.src,
    width: image.width,
    height: image.height,
    alt: image.alt ?? fallbackAlt,
    hotspot: typeof x === "number" && typeof y === "number" ? {x, y} : undefined,
  };
}

const tone = (t: string | null): Tone => (t === "light" ? "light" : "dark");
const nonEmpty = <T,>(list: T[] | null | undefined) => (list && list.length > 0 ? list : undefined);
const paragraphs = (text: string | null | undefined) =>
  nonEmpty(
    text
      ?.split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
  );
const toCredits = (list: {role: string | null; name: string | null}[] | null | undefined): Credit[] | undefined =>
  nonEmpty((list ?? []).flatMap((c) => (c.role && c.name ? [{role: c.role, name: c.name}] : [])));

function toProject(doc: PROJECTS_QUERY_RESULT[number]): Project | null {
  const title = doc.title ?? "";
  const cover = toImg(doc.cover, title);
  if (!title || !cover) return null;

  const subItems = (doc.subProjects ?? []).flatMap((s): SubProject[] => {
    const image = toImg(s.image, s.title ?? title);
    if (!s.title || !image) return [];
    return [
      {
        title: s.title,
        colour: s.colour ?? palette.linen,
        tone: tone(s.tone),
        image,
        slug: s.slug ?? undefined,
        tags: nonEmpty(s.tags),
        description: paragraphs(s.description),
        credits: toCredits(s.credits),
        video: s.video ?? undefined,
        links: nonEmpty((s.links ?? []).flatMap((l) => (l.label && l.url ? [{label: l.label, url: l.url}] : []))),
        gallery: nonEmpty((s.gallery ?? []).flatMap((g) => toImg(g, s.title ?? title) ?? [])),
      },
    ];
  });

  return {
    slug: doc.slug,
    title,
    featured: doc.featured,
    roles: doc.roles ?? "",
    tags: doc.tags ?? [],
    colour: doc.colour ?? palette.linen,
    tone: tone(doc.tone),
    cover,
    gallery: (doc.gallery ?? []).flatMap((g) => toImg(g, title) ?? []),
    description: paragraphs(doc.description),
    credits: toCredits(doc.credits),
    caption: doc.caption ?? undefined,
    subProjects: subItems.length
      ? {label: doc.subProjectsLabel ?? "Projects", items: subItems}
      : undefined,
  };
}

/** All projects in order, for the Work page. Falls back to the seed content until Sanity has projects. */
export async function getProjects(): Promise<Project[]> {
  const {data} = await cachedSanity({query: PROJECTS_QUERY, perspective: "published", stega: false});
  const projects = (data ?? []).flatMap((doc) => toProject(doc) ?? []);
  return projects.length > 0 ? projects : seedProjects;
}

/** A project with its position in the full list, which is the number it shows everywhere. */
export type Numbered = {project: Project; number: number};

/** Every project, numbered. */
export async function getWork(): Promise<Numbered[]> {
  const projects = await getProjects();
  return projects.map((project, i) => ({project, number: i + 1}));
}

/** The projects shown as panels on the home page, keeping their numbers from the full list. */
export async function getFeatured(): Promise<Numbered[]> {
  return (await getWork()).filter(({project}) => project.featured !== false);
}

export async function getProject(slug: string) {
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return null;
  const n = projects.length;
  return {
    project: projects[index],
    number: index + 1,
    total: n,
    prev: projects[(index - 1 + n) % n],
    next: projects[(index + 1) % n],
  };
}

/** Where a Previous / Next panel leads. */
export type Neighbour = {href: string; title: string; colour: string; tone: Tone; image: Img};

export const projectHref = (p: Project) => `/work/${p.slug}`;
export const subProjectHref = (p: Project, s: SubProject) =>
  s.slug && s.gallery?.length ? `/work/${p.slug}/${s.slug}` : undefined;

export const projectNeighbour = (p: Project): Neighbour => ({
  href: projectHref(p),
  title: p.title,
  colour: p.colour,
  tone: p.tone,
  image: p.cover,
});

/** The sub-projects of a project that have their own page. */
export const subPages = (p: Project) =>
  (p.subProjects?.items ?? []).flatMap((s) => {
    const href = subProjectHref(p, s);
    return href ? [{sub: s, href}] : [];
  });

/**
 * One sub-project page. Previous / Next walk through its siblings, and the first and last lead back
 * to the parent project, as on the original site.
 */
export async function getSubProject(slug: string, subSlug: string) {
  const found = await getProject(slug);
  if (!found) return null;
  const {project} = found;
  const pages = subPages(project);
  const index = pages.findIndex((p) => p.sub.slug === subSlug);
  if (index === -1) return null;

  const neighbour = (i: number): Neighbour => {
    const page = pages[i];
    if (!page) return projectNeighbour(project);
    return {href: page.href, title: page.sub.title, colour: page.sub.colour, tone: page.sub.tone, image: page.sub.image};
  };

  return {
    project,
    sub: pages[index].sub,
    number: index + 1,
    total: pages.length,
    prev: neighbour(index - 1),
    next: neighbour(index + 1),
  };
}

function toAbout(doc: NonNullable<ABOUT_QUERY_RESULT>): About | null {
  if (!doc.bio || !doc.email) return null;
  return {
    bio: doc.bio,
    specialties: doc.specialties ?? [],
    interests: doc.interests ?? [],
    portrait: toImg(doc.portrait, "Portrait of Melissa Chai"),
    email: doc.email,
    instagram:
      doc.instagramUrl && doc.instagramHandle
        ? {handle: doc.instagramHandle, url: doc.instagramUrl}
        : null,
  };
}

/** About and contact details. Falls back to the seed content until Sanity has them. */
export async function getAbout(): Promise<About> {
  const {data} = await cachedSanity({query: ABOUT_QUERY, perspective: "published", stega: false});
  return (data && toAbout(data)) ?? seedAbout;
}
