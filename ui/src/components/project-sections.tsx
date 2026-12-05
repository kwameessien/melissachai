import Image from "next/image";
import Link from "next/link";
import type {ReactNode} from "react";
import type {Credit, Img} from "@/content/site";

export const pad = (n: number) => String(n).padStart(2, "0");

export function ProjectHead({eyebrow, title, tags}: {eyebrow: ReactNode; title: string; tags: string[]}) {
  return (
    <header className="project-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="project-head__title">{title}</h1>
      </div>
      <p className="project-head__tags">
        {tags.map((t, i) => (
          <span key={t}>
            {t}
            {i < tags.length - 1 ? <br /> : null}
          </span>
        ))}
      </p>
    </header>
  );
}

/** Eyebrow for a sub-project page: the parent project (a link back) and its position. */
export function SubEyebrow({href, project, number, total}: {href: string; project: string; number: number; total: number}) {
  return (
    <>
      <Link href={href} className="project-head__parent">
        {project}
      </Link>
      &nbsp;&nbsp;{pad(number)} / {pad(total)}
    </>
  );
}

export function ProjectBody({description, credits}: {description?: string[]; credits?: Credit[]}) {
  if (!description && !credits) return null;
  return (
    <section className="project-body">
      {description ? (
        <>
          <h2 className="eyebrow project-body__label">The project</h2>
          <div className="project-body__text">
            {description.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </>
      ) : null}
      {credits ? (
        <>
          <h2 className={`eyebrow project-body__label${description ? " credits" : ""}`}>Credits</h2>
          <dl className={`credits__list${description ? " credits" : ""}`}>
            {credits.map((c) => (
              <div key={`${c.role}-${c.name}`} className="credits__row">
                <dt className="eyebrow">{c.role}</dt>
                <dd>{c.name}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
    </section>
  );
}

/** A self-hosted video, sized from its poster so the page doesn't jump while it loads. */
export function ProjectVideo({src, poster, title}: {src: string; poster: Img; title: string}) {
  return (
    <section className="project-video" aria-label={`${title} video`}>
      <video
        src={src}
        poster={poster.src}
        controls
        playsInline
        preload="metadata"
        className="project-video__player"
        style={{aspectRatio: `${poster.width} / ${poster.height}`}}
      />
    </section>
  );
}

const isWide = (img: Img) => img.width > img.height;

export function Gallery({images, caption}: {images: Img[]; caption?: string}) {
  if (images.length === 0) return null;
  return (
    <section className="gallery" aria-label="Gallery">
      {images.map((img, i) => (
        <figure key={img.src} className={`gallery__item${isWide(img) ? " gallery__item--wide" : ""}`}>
          <Image
            src={img.src}
            alt={img.alt}
            width={img.width}
            height={img.height}
            sizes={isWide(img) ? "100vw" : "(max-width: 760px) 100vw, 50vw"}
            className="h-auto w-full"
          />
          {i === 0 && caption ? <figcaption className="gallery__caption">{caption}</figcaption> : null}
        </figure>
      ))}
    </section>
  );
}
