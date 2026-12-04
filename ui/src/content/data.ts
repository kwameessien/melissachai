import type {ABOUT_QUERY_RESULT, PROJECTS_QUERY_RESULT} from "../../sanity.types";
import {cachedSanity} from "@/sanity/live";
import {ABOUT_QUERY, PROJECTS_QUERY} from "@/sanity/queries";
import {palette, seedAbout, seedProjects, type About, type Img, type Project, type Tone} from "./site";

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

function toProject(doc: PROJECTS_QUERY_RESULT[number]): Project | null {
  const title = doc.title ?? "";
  const cover = toImg(doc.cover, title);
  if (!title || !cover) return null;

  const subItems = (doc.subProjects ?? []).flatMap((s) => {
    const image = toImg(s.image, s.title ?? title);
    return s.title && image
      ? [{title: s.title, colour: s.colour ?? palette.linen, tone: tone(s.tone), image}]
      : [];
  });

  return {
    slug: doc.slug,
    title,
    roles: doc.roles ?? "",
    tags: doc.tags ?? [],
    colour: doc.colour ?? palette.linen,
    tone: tone(doc.tone),
    cover,
    gallery: (doc.gallery ?? []).flatMap((g) => toImg(g, title) ?? []),
    description: nonEmpty(
      doc.description
        ?.split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    ),
    credits: nonEmpty(
      (doc.credits ?? []).flatMap((c) => (c.role && c.name ? [{role: c.role, name: c.name}] : [])),
    ),
    caption: doc.caption ?? undefined,
    subProjects: subItems.length
      ? {label: doc.subProjectsLabel ?? "Projects", items: subItems}
      : undefined,
  };
}

/** All projects in home order. Falls back to the seed content until Sanity has projects. */
export async function getProjects(): Promise<Project[]> {
  const {data} = await cachedSanity({query: PROJECTS_QUERY, perspective: "published", stega: false});
  const projects = (data ?? []).flatMap((doc) => toProject(doc) ?? []);
  return projects.length > 0 ? projects : seedProjects;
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
