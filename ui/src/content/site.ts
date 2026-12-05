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
/** One shoot or campaign inside a project. With a slug and gallery it gets its own page. */
export type SubProject = {
  title: string;
  colour: string;
  tone: Tone;
  /** Shown on the band. */
  image: Img;
  slug?: string;
  tags?: string[];
  description?: string[];
  credits?: Credit[];
  gallery?: Img[];
  /** URL of an MP4 played at the top of its page, with `image` as the poster. */
  video?: string;
  /** Shown on the band, e.g. a product name linking to its Instagram post. */
  links?: BandLink[];
};

export type BandLink = {label: string; url: string};

export type Project = {
  slug: string;
  title: string;
  /** False keeps the project off the home panels. It is still listed on the Work page. */
  featured?: boolean;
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
};

/** Photos from the original melissachai.com, in the order each project page showed them. */
const series = (name: string, sizes: [number, number][], alt: string) =>
  sizes.map(([w, h], i) => img(i === 0 ? name : `${name}-${i}`, w, h, alt));

const P: [number, number] = [1600, 2400];
const L: [number, number] = [2400, 1600];

const [cops, ...copsRest] = series(
  "cops",
  [[1591, 2400], [1071, 1750], [1591, 2400], [1591, 2400], [1591, 2400], [1591, 2400], [1591, 2400], [1188, 1791], [1188, 1791], [1591, 2400]],
  "Cops pop-up in New York",
);
// Page order on the original site: 1, 3, 2, 4, 5, 6, 7, 8, then the home-page photo (9).
const copsGallery = [1, 3, 2, 4, 5, 6, 7, 8, 9].map((n) => copsRest[n - 1]);
const [hanvoice, ...hanvoiceGallery] = series("hanvoice", [P, [1599, 2400], P, P, P, P, P, P, P, [1599, 2400], [2400, 1599]], "Hanvoice production design");
const [etsy, ...etsyGallery] = series("etsy", [L, L, L, P, L, [2400, 1599], P, P, L, L, P], "Etsy event");
const [weddings, ...weddingsGallery] = series("weddings", [[1757, 2400], L, P, P, P, P, P], "Wedding by Melissa Chai");

const ruru = img("ruru", 2400, 1600, "Ruru Baked shop interior with a glass counter of cones");
const ruruInteriors = img("ruru-interiors", 533, 800, "Ruru Baked interiors");
const ruruMerch = img("ruru-merchandise", 1600, 2400, "Ruru Baked merchandise");
const wwake = img("wwake", 1920, 2400, "Wwake jewellery");
const wwakeLiquid = img("wwake-liquid-form", 1920, 2400, "Wwake Liquid Form");
const wwakeGestures = img("wwake-gestures", 1920, 2400, "Wwake Gestures");
const haven = img("haven", 2048, 1365, "Haven editorial");
const musicvideos = img("musicvideos", 1380, 1382, "A woman seated in a wood-panelled room, blurred in motion");
const branded = img("branded", 1920, 2400, "Branded content");
const portrait = img("portrait", 1919, 2400, "Portrait of Melissa Chai");

type SubPage = Required<Pick<SubProject, "slug" | "tags" | "credits" | "gallery">> & Pick<SubProject, "video">;
/** A band with its own page, or one that only carries links. */
const sub = (title: string, colour: string, tone: Tone, image: Img, page?: SubPage | {links: BandLink[]}): SubProject => ({
  title,
  colour,
  tone,
  image,
  ...page,
});

/** A sub-project's photos, saved as /images/work/<dir>/01.jpg, 02.jpg… in the original page order. */
const shots = (dir: string, sizes: [number, number][], alt: string) =>
  sizes.map(([width, height], i) => ({
    src: `/images/work/${dir}/${String(i + 1).padStart(2, "0")}.jpg`,
    width,
    height,
    alt,
  }));

const credit = (role: string, name: string): Credit => ({role, name});
/** A link to one of Melissa's Instagram posts, as on the original Branded Content page. */
const ig = (label: string, id: string): BandLink => ({label, url: `https://www.instagram.com/p/${id}/`});
const paolo = credit("Photographer", "Paolo Azarraga");
const paoloAD = credit("Photographer + Art Direction", "Paolo Azarraga");
const melissaADStylist = credit("Art Direction + Stylist", "Melissa Chai");
const jefford = credit("Assistant", "Jefford Lam");
const editorialTags = ["Art Direction", "Production", "Stylist"];

// Common photo sizes on the sub-project pages.
const W: [number, number] = [2048, 1365];
const T: [number, number] = [1600, 2400];
const H: [number, number] = [2400, 1600];
const K: [number, number] = [1599, 2400];
const F: [number, number] = [1638, 2048];
const R: [number, number] = [1591, 2400];
const V: [number, number] = [1920, 2400];
// Video frames.
const MV43: [number, number] = [1920, 1440];
const MV169: [number, number] = [1920, 1080];

const wwakeCredits = [paolo, credit("Art Direction", "Melissa Chai"), credit("Stylist", "Melissa Chai")];

export const seedProjects: Project[] = [
  {
    slug: "cops",
    title: "Cops",
    roles: "Production · Event Design",
    tags: ["New York", "Production", "Event Design"],
    colour: palette.linen,
    tone: "dark",
    cover: cops,
    gallery: copsGallery,
    caption: "Soho House rooftop, DUMBO",
    description: [
      "Toronto based donut shop, COPS, ran a week-long series of “cop-ups” in New York. The task was to create a functional, transportable table built around the brand’s slogan, “Art Worth Eating”. The set-up was flat packed and flown from Toronto to NYC in order to pop-up in various areas of the city.",
      "The kick-off of events was a full COPS takeover at the SOHO HOUSE rooftop in DUMBO. Each activation varied, however, featured multiple immersive experiences including a gallery, oversized “eat cops” letters and donuts, of course.",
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
    tags: ["Production Design", "Art Direction"],
    colour: palette.sage,
    tone: "dark",
    cover: hanvoice,
    gallery: hanvoiceGallery,
    description: [
      "HanVoice, a Canadian human rights charity, featured an immersive exhibit to share powerful stories from North Korean millennials about their daily lives in markets. “The People’s Museum of North Korea” included a gallery and informational hall, a traditional North Korean marketplace, and gift shop. The museum raises money for HanVoice’s historic resettlement program, which allows Canadians to privately sponsor and resettle North Korean refugees in Canada.",
    ],
    credits: [
      {role: "Agency", name: "Arena"},
      {role: "Production", name: "Liam Wilkings + Melissa Chai"},
    ],
  },
  {
    slug: "rurubaked",
    title: "Ruru Baked",
    roles: "Creative Direction",
    tags: ["Creative Direction", "Production", "Stylist", "Photography"],
    colour: palette.rose,
    tone: "dark",
    cover: ruru,
    gallery: [],
    subProjects: {
      label: "Two projects",
      items: [
        sub("Interiors", palette.sand, "dark", ruruInteriors, {
          slug: "interiors",
          tags: ["Toronto", "Photography"],
          credits: [credit("Photos", "Melissa Chai"), credit("Photo Assist", "Liam Wilkings")],
          gallery: shots(
            "rurubaked/interiors",
            [[533, 800], [534, 800], [800, 533], [800, 533], [800, 533], [533, 800], [533, 800], [800, 533]],
            "Ruru Baked interiors",
          ),
        }),
        sub("Merchandise", palette.rose, "dark", ruruMerch, {
          slug: "merchandise",
          tags: ["Photography", "Art Direction", "Stylist"],
          credits: [credit("Photographer", "Melissa Chai"), credit("Styling", "Liam Wilkings + Melissa Chai")],
          gallery: shots("rurubaked/merchandise", [T, [1599, 2400], T, T, T, T, T, T, T, T, T], "Ruru Baked merchandise"),
        }),
      ],
    },
  },
  {
    slug: "wwake",
    title: "Wwake",
    roles: "Creative Direction",
    tags: ["Creative Direction", "Production", "Stylist"],
    colour: palette.plum,
    tone: "light",
    cover: wwake,
    gallery: [],
    subProjects: {
      label: "Two campaigns",
      items: [
        sub("Liquid Form", palette.linen, "dark", wwakeLiquid, {
          slug: "liquid-form",
          tags: ["Creative Direction", "Production", "Stylist"],
          credits: wwakeCredits,
          gallery: shots("wwake/liquid-form", Array(9).fill(V), "Wwake Liquid Form"),
        }),
        sub("Gestures", palette.plum, "light", wwakeGestures, {
          slug: "gestures",
          tags: ["Creative Direction", "Production", "Stylist"],
          credits: wwakeCredits,
          gallery: shots("wwake/gestures", Array(9).fill(V), "Wwake Gestures"),
        }),
      ],
    },
  },
  {
    slug: "etsy",
    title: "Etsy",
    roles: "Event Production",
    tags: ["Creative Direction", "Event Production"],
    colour: palette.mist,
    tone: "dark",
    cover: etsy,
    gallery: etsyGallery,
    description: [
      "Canadian lead for media events and experiences including seasonal showrooms, trends presentations, influencer experiences and campaign driven events from start to finish.",
    ],
    credits: [
      {role: "Event Design + Production", name: "Melissa Chai"},
      {role: "Photographers", name: "Allison Kuhl, Paolo Azarraga, Melissa Chai"},
      {role: "Videographers", name: "Jeremy Lee, Kyle Hay, Adam Madryzck"},
    ],
  },
  {
    slug: "haven",
    title: "Haven",
    roles: "Art Direction · Styling",
    tags: ["Art Direction", "Production", "Stylist"],
    colour: palette.olive,
    tone: "light",
    cover: haven,
    gallery: [],
    subProjects: {
      label: "Seven editorials",
      items: [
        sub("Kapital", palette.linen, "dark", img("haven-kapital", 1599, 2400, "Haven × Kapital editorial"), {
          slug: "kapital",
          tags: ["Production", "Stylist"],
          credits: [paoloAD, credit("Stylist", "Melissa Chai"), credit("Model", "Cohen (Elite)")],
          gallery: shots("haven/kapital", [K, K, K, K, K, K, W, K, K, W, K], "Haven × Kapital editorial"),
        }),
        sub("Like This Like That", palette.mist, "dark", img("haven-like-this-like-that", 1638, 2048, "Haven Like This Like That editorial"), {
          slug: "like-this-like-that",
          tags: editorialTags,
          credits: [paolo, melissaADStylist, credit("Model", "Felix (Ciotti)")],
          gallery: shots("haven/like-this-like-that", [F, F, F, F, F, F, W, F, W, F, F, F, W], "Haven Like This Like That editorial"),
        }),
        sub("Arrested Motion", palette.mauve, "light", img("haven-arrested-motion", 2048, 1365, "Haven Arrested Motion editorial"), {
          slug: "arrested-motion",
          tags: ["Props", "Stylist"],
          credits: [paoloAD, credit("Props + Wardrobe Stylist", "Melissa Chai"), jefford, credit("Model", "Soolean (Elmer Olsen)")],
          gallery: shots("haven/arrested-motion", Array(9).fill(W), "Haven Arrested Motion editorial"),
        }),
        sub("Kapital", palette.sand, "dark", img("haven-kapital-2", 1600, 2400, "Haven × Kapital editorial"), {
          slug: "kapital-2",
          tags: editorialTags,
          credits: [paolo, melissaADStylist, credit("Model", "Stefano (Elite)"), jefford],
          gallery: shots("haven/kapital-2", [H, T, W, W, T, T, W, W, T, W, T, W], "Haven × Kapital editorial"),
        }),
        sub("Arc’teryx Veilance", palette.olive, "light", img("haven-arcteryx-veilance", 2048, 1365, "Haven × Arc’teryx Veilance editorial"), {
          slug: "arcteryx-veilance",
          tags: ["Stylist"],
          credits: [
            paoloAD,
            credit("Video", "Gerald Lenon"),
            jefford,
            credit("Stylist", "Melissa Chai"),
            credit("Models", "Nick + Nathan (Want Management)"),
          ],
          gallery: shots("haven/arcteryx-veilance", Array(8).fill(W), "Haven × Arc’teryx Veilance editorial"),
        }),
        sub("Static Energy", palette.rose, "dark", img("haven-static-energy", 1600, 2400, "Haven Static Energy editorial"), {
          slug: "static-energy",
          tags: editorialTags,
          credits: [paolo, melissaADStylist, credit("Model", "Foley (Elite)")],
          gallery: shots("haven/static-energy", [H, T, T, H, T, T, T, T, H, T, T, [2400, 1599]], "Haven Static Energy editorial"),
        }),
        sub("Seemed Good at the Time", palette.plum, "light", img("haven-seemed-good", 1600, 2400, "Haven Seemed Good at the Time editorial"), {
          slug: "seemed-good-at-the-time",
          tags: editorialTags,
          credits: [paolo, melissaADStylist, credit("Model", "Fox (Elite)")],
          gallery: shots(
            "haven/seemed-good-at-the-time",
            [T, T, R, H, T, T, R, R, R, T, T, T, T, T, T, R, T, T, T],
            "Haven Seemed Good at the Time editorial",
          ),
        }),
      ],
    },
  },
  {
    slug: "musicvideos",
    title: "Music Videos",
    roles: "Stylist · Art Director",
    tags: ["Art Direction", "Production", "Stylist"],
    colour: palette.sand,
    tone: "dark",
    cover: musicvideos,
    gallery: [],
    // The three videos from the original page (via yt-dlp), with stills taken from them.
    // The MP4s live in public/videos, which git ignores: Sanity holds the uploaded copies.
    subProjects: {
      label: "Three videos",
      items: [
        sub("Rotting Fruit", palette.sand, "dark", img("musicvideos/rotting-fruit/01", 1920, 1440, "Kaleah Lee, Rotting Fruit"), {
          slug: "rotting-fruit",
          video: "/videos/musicvideos/rotting-fruit.mp4",
          tags: ["Kaleah Lee", "Stylist"],
          credits: [
            credit("Director + Editor", "Rosanna Peng"),
            credit("DP", "Peter Planta"),
            credit("Gaffer", "Marc Yungco"),
            credit("Key Grip", "Phil Planta"),
            credit("Stylist", "Melissa Chai"),
            credit("HMUA", "Sydney Heinrich"),
          ],
          gallery: shots("musicvideos/rotting-fruit", Array(6).fill(MV43), "Kaleah Lee, Rotting Fruit"),
        }),
        sub("Looking for You", palette.sage, "dark", img("musicvideos/looking-for-you/01", 1920, 1080, "Ralph, Looking for You"), {
          slug: "looking-for-you",
          video: "/videos/musicvideos/looking-for-you.mp4",
          tags: ["Ralph", "Production"],
          credits: [
            credit("Director + Editor", "Rosanna Peng"),
            credit("Producer", "Melissa Chai"),
            credit("DP", "Nina Djacic"),
            credit("1st AC", "Bassem Azer"),
            credit("Art Director", "Danielle Reynolds"),
            credit("Gaffer", "Dakota Mazzuca"),
            credit("Swing", "Evan Leonard"),
            credit("Stylist", "Jackie McKeown"),
            credit("MUA", "Nate Palacios"),
            credit("Hair", "Ronnie Dag"),
          ],
          gallery: shots("musicvideos/looking-for-you", Array(6).fill(MV169), "Ralph, Looking for You"),
        }),
        sub("Afterglow", palette.moss, "light", img("musicvideos/afterglow/01", 1920, 1080, "Luna Li, Afterglow"), {
          slug: "afterglow",
          video: "/videos/musicvideos/afterglow.mp4",
          tags: ["Luna Li", "Art Direction"],
          credits: [
            credit("Director", "Rosanna Peng"),
            credit("Producer", "Somewherelse"),
            credit("DP", "Keenan Lynch"),
            credit("1st AC", "Arvin Cordova"),
            credit("Gaffer", "Edwin Lau"),
            credit("Key Grip", "Sierra Sun"),
            credit("VFX", "Mimi Vuong"),
            credit("Art Director", "Melissa Chai"),
            credit("Props Master", "Liam Wilkings"),
            credit("HMUA", "Anne Kwon"),
            credit("Stylist", "Cat Calica"),
            credit("Title Design", "Stephen Bogdan"),
            credit("Colorist", "Hayley Stablow"),
          ],
          gallery: shots("musicvideos/afterglow", Array(6).fill(MV169), "Luna Li, Afterglow"),
        }),
      ],
    },
  },
  {
    slug: "weddings",
    title: "Weddings",
    roles: "Production · Event Design",
    tags: ["Event Design", "Production"],
    colour: palette.mauve,
    tone: "light",
    cover: weddings,
    gallery: weddingsGallery,
    description: [
      "Crafting intimate and personalized weddings focused on the special moments and custom details.",
    ],
  },
  {
    slug: "branded-content",
    title: "Branded Content",
    roles: "Creative Direction",
    tags: ["Photographer", "Partnerships", "Creative Direction", "Production", "Styling"],
    colour: palette.moss,
    tone: "light",
    cover: branded,
    gallery: [],
    subProjects: {
      label: "Six brands",
      items: [
        sub("Palermo", palette.sand, "dark", img("branded-palermo", 1600, 2400, "Palermo body oil and face oil"), {
          links: [ig("Body Oil + Face Oil", "CegrMROLsXQ"), ig("Repair + Relax Routine Kit", "Cg4eXjIAm5B")],
        }),
        sub("Fable", palette.sage, "dark", img("branded-fable", 1920, 2400, "Fable dinnerware set with macarons")),
        sub("Kotn", palette.linen, "dark", img("branded-kotn", 1600, 2400, "Kotn matching set"), {
          links: [
            ig("Matching Set", "CI8gzENAKds"),
            ig("Button Down", "B2E_5wPA9TK"),
            ig("Tank", "Bz0ogpeA06v"),
            ig("Actual Source", "CfT-Qb7gNls"),
          ],
        }),
        sub("Away", palette.mist, "dark", img("branded-away", 1920, 2400, "Away aluminium luggage"), {
          links: [ig("Aluminum Luggage", "ClyjiLJARVd")],
        }),
        sub("Cetaphil", palette.rose, "dark", img("branded-cetaphil", 1919, 2400, "Cetaphil"), {
          links: ["BXMMr1njkOY", "BXO6rR4D5gy", "BXRdSxmDPW2", "BXjeed1jbKv", "BXl8asDjN10", "BXnteWRjUc7"].map((id, i) =>
            ig(String(i + 1), id),
          ),
        }),
        sub("Ocin", palette.moss, "light", img("branded-ocin", 1920, 2400, "Ocin swimwear"), {
          links: [ig("Swim Wear", "CmHLdMYrJ7J")],
        }),
      ],
    },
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
  bio: "An experienced creative with 11 years in marketing. My passion for the unconventional is reflected through bringing imaginary worlds to reality by orchestrating memorable events, navigating collaborations, designing spaces and sharing brand stories.",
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
  portrait,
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
