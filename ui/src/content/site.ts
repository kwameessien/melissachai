/**
 * Seed content. Sanity is the source of truth: this file is what the import script loads into
 * Sanity, and what the site falls back to while Sanity has no projects yet.
 */

export type Img = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Focal point from Sanity's hotspot tool, 0–1 on each axis. */
  hotspot?: {x: number; y: number};
};

const img = (name: string, width: number, height: number, alt: string): Img => ({
  src: `/images/work/${name}.jpg`,
  width,
  height,
  alt,
});

/** Palette sampled from the work. Each project owns one colour for its Veil panel. */
/** CSS object-position for an image's hotspot. */
export const focus = (img: Img) =>
  img.hotspot ? `${(img.hotspot.x * 100).toFixed(1)}% ${(img.hotspot.y * 100).toFixed(1)}%` : undefined;

export const palette = {
  ink: "#221e20",
  paper: "#f4f1ea",
  linen: "#e6ded0",
  sage: "#989075",
  rose: "#d88f94",
  plum: "#4d3637",
  mist: "#a9b1b8",
  olive: "#75693f",
  sand: "#cdb49e",
  mauve: "#745152",
  moss: "#5b5231",
} as const;

export type Tone = "dark" | "light";

export type Credit = {role: string; name: string};
export type SubProject = {title: string; colour: string; tone: Tone; image: Img};

export type Project = {
  slug: string;
  title: string;
  /** Short roles shown on the home panel. */
  roles: string;
  /** Tags shown beside the title on the project page. */
  tags: string[];
  colour: string;
  /** Text tone on top of the colour: "dark" text on light colours, "light" text on dark ones. */
  tone: Tone;
  cover: Img;
  gallery: Img[];
  description?: string[];
  credits?: Credit[];
  caption?: string;
  subProjects?: {label: string; items: SubProject[]};
  /** True while the photos are stand-ins until the real project images are added. */
  placeholderImages?: boolean;
};

const cops = img("cops", 663, 1000, "Cops pop-up table on a rooftop in New York");
const cops1 = img("cops-1", 663, 1000, "The Cops table at dusk beneath the Manhattan Bridge");
const cops2 = img("cops-2", 663, 1000, "Photographs pegged on a line over the East River");
const hanvoice = img("hanvoice", 666, 1000, "Hanvoice project photograph");
const hanvoice1 = img("hanvoice-1", 666, 1000, "Hanvoice project photograph");
const hanvoice2 = img("hanvoice-2", 666, 1000, "Hanvoice project photograph");
const ruru = img("ruru", 1000, 666, "Ruru Baked project photograph");
const wwake = img("wwake", 800, 1000, "Wwake project photograph");
const etsy = img("etsy", 1000, 666, "Etsy event photograph");
const etsy1 = img("etsy-1", 1000, 666, "Etsy event photograph");
const etsy2 = img("etsy-2", 666, 1000, "Etsy event photograph");
const haven = img("haven", 1000, 666, "Haven editorial");
const haven1 = img("haven-1", 1000, 666, "Haven editorial in motion");
const haven2 = img("haven-2", 666, 1000, "Haven editorial portrait");
const hero = img("hero", 800, 1000, "Hands in soft light");
const weddings = img("weddings", 732, 1000, "Bride holding a white bouquet");
const weddings1 = img("weddings-1", 666, 1000, "Flowers in a white vase");
const weddings2 = img("weddings-2", 666, 1000, "Couple silhouetted against a window");

export const seedProjects: Project[] = [
  {
    slug: "cops",
    title: "Cops",
    roles: "Production · Event Design",
    tags: ["New York", "Production", "Event Design"],
    colour: palette.linen,
    tone: "dark",
    cover: cops,
    gallery: [cops1, cops2],
    caption: "Soho House rooftop, DUMBO",
    description: [
      "A week of pop-ups in New York for a Toronto donut shop. The brief was a functional, transportable table built around the slogan “Art Worth Eating” — flat-packed and flown from Toronto to NYC.",
      "The series opened with a full takeover of the Soho House rooftop in DUMBO. Each activation after that took a new shape: a gallery, oversized “eat cops” letters, and donuts everywhere.",
    ],
    credits: [
      {role: "Creative Direction", name: "Melissa Chai"},
      {role: "Creative Production", name: "Liam Wilkings"},
      {role: "Event Design", name: "Liam Wilkings + Melissa Chai"},
      {role: "Photos", name: "Nathan Legiehn"},
    ],
  },
  {
    slug: "hanvoice",
    title: "Hanvoice",
    roles: "Production Design",
    tags: ["Production Design", "Art Direction", "Prop Stylist"],
    colour: palette.sage,
    tone: "dark",
    cover: hanvoice,
    gallery: [hanvoice1, hanvoice2],
  },
  {
    slug: "rurubaked",
    title: "Ruru Baked",
    roles: "Creative Direction",
    tags: ["Creative Direction", "Photography", "Stylist"],
    colour: palette.rose,
    tone: "dark",
    cover: ruru,
    gallery: [],
  },
  {
    slug: "wwake",
    title: "Wwake",
    roles: "Creative Direction",
    tags: ["Creative Direction", "Stylist", "Content Creation"],
    colour: palette.plum,
    tone: "light",
    cover: wwake,
    gallery: [],
  },
  {
    slug: "etsy",
    title: "Etsy",
    roles: "Event Production",
    tags: ["Creative Direction", "Event Production"],
    colour: palette.mist,
    tone: "dark",
    cover: etsy2,
    gallery: [etsy, etsy1],
  },
  {
    slug: "haven",
    title: "Haven",
    roles: "Art Direction · Styling",
    tags: ["Art Direction", "Production", "Stylist"],
    colour: palette.olive,
    tone: "light",
    cover: haven2,
    gallery: [],
    subProjects: {
      label: "Seven editorials",
      items: [
        {title: "Kapital", colour: palette.linen, tone: "dark", image: haven},
        {title: "Like This Like That", colour: palette.mist, tone: "dark", image: haven1},
        {title: "Arrested Motion", colour: palette.mauve, tone: "light", image: haven2},
        {title: "Kapital", colour: palette.sand, tone: "dark", image: haven},
        {title: "Arc’teryx Veilance", colour: palette.olive, tone: "light", image: haven1},
        {title: "Static Energy", colour: palette.rose, tone: "dark", image: haven2},
        {title: "Seemed Good at the Time", colour: palette.plum, tone: "light", image: haven},
      ],
    },
  },
  {
    slug: "musicvideos",
    title: "Music Videos",
    roles: "Stylist · Art Director",
    tags: ["Stylist", "Production", "Art Director"],
    colour: palette.sand,
    tone: "dark",
    cover: hero,
    gallery: [],
    placeholderImages: true,
  },
  {
    slug: "weddings",
    title: "Weddings",
    roles: "Production · Event Design",
    tags: ["Event Design", "Production"],
    colour: palette.mauve,
    tone: "light",
    cover: weddings,
    gallery: [weddings1, weddings2],
    description: [
      "Crafting intimate and personalized weddings focused on the special moments and custom details.",
    ],
  },
  {
    slug: "branded-content",
    title: "Branded Content",
    roles: "Creative Direction",
    tags: ["Creative Direction", "Production"],
    colour: palette.moss,
    tone: "light",
    cover: cops2,
    gallery: [],
    placeholderImages: true,
  },
];

export type About = {
  bio: string;
  specialties: string[];
  interests: string[];
  portrait: Img | null;
  email: string;
  instagram: {handle: string; url: string} | null;
};

export const seedAbout: About = {
  bio: "An experienced creative with 11 years in marketing. My passion for the unconventional is reflected through bringing imaginary worlds to reality — orchestrating memorable events, navigating collaborations, designing spaces and sharing brand stories.",
  specialties: [
    "Creative Direction",
    "Production",
    "Art Direction",
    "Styling",
    "Production Design",
    "Experiential",
    "Influencer Marketing",
  ],
  interests: ["Design", "Travel", "Photography"],
  /** Stand-in until a headshot is added. */
  portrait: hero,
  email: "melissadchai@gmail.com",
  instagram: {handle: "@melissa_chai", url: "https://www.instagram.com/melissa_chai"},
};

/** Footer tiles, left to right. */
export const footerTiles = [
  palette.linen,
  palette.sage,
  palette.rose,
  palette.plum,
  palette.mist,
  palette.olive,
  palette.sand,
  palette.mauve,
];
