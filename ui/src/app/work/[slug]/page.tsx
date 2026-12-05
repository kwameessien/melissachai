import type {Metadata} from "next";
import Image from "next/image";
import {notFound} from "next/navigation";
import {Suspense, type CSSProperties} from "react";
import {PrevNext} from "@/components/prev-next";
import {getProject, getProjects} from "@/content/data";
import {focus, type Img} from "@/content/site";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({slug: p.slug}));
}

export async function generateMetadata({params}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const {slug} = await params;
  const found = await getProject(slug);
  return found ? {title: found.project.title} : {};
}

const isWide = (img: Img) => img.width > img.height;

export default function ProjectPage({params}: PageProps<"/work/[slug]">) {
  // Known projects are prerendered; a project added in Sanity after the build streams in here.
  return (
    <Suspense fallback={<div className="project-head" aria-busy />}>
      {params.then(({slug}) => (
        <ProjectContent slug={slug} />
      ))}
    </Suspense>
  );
}

async function ProjectContent({slug}: {slug: string}) {
  const found = await getProject(slug);
  if (!found) notFound();
  const {project, number, total, prev, next} = found;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <article>
      <header className="project-head">
        <div>
          <p className="eyebrow">
            Project&nbsp;&nbsp;{pad(number)} / {pad(total)}
          </p>
          <h1 className="project-head__title">{project.title}</h1>
        </div>
        <p className="project-head__tags">
          {project.tags.map((t, i) => (
            <span key={t}>
              {t}
              {i < project.tags.length - 1 ? <br /> : null}
            </span>
          ))}
        </p>
      </header>

      {project.subProjects ? (
        <section className="bands" aria-label={project.subProjects.label}>
          <p className="eyebrow bands__label">{project.subProjects.label}</p>
          <ul className="bands__list" style={{"--bands": project.subProjects.items.length} as CSSProperties}>
            {project.subProjects.items.map((s, i) => (
              <li key={`${s.title}-${i}`} className="band" data-tone={s.tone} tabIndex={0}>
                <Image src={s.image.src} alt={s.image.alt} fill sizes="100vw" className="band__img" style={{objectPosition: focus(s.image)}} />
                <span className="band__colour" style={{background: s.colour}} aria-hidden />
                <span className="band__shade" aria-hidden />
                <span className="band__num">{pad(i + 1)}</span>
                <span className="band__title">{s.title}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className="project-hero">
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            fill
            sizes="100vw"
            className="object-cover"
            style={{objectPosition: focus(project.cover)}}
            preload
          />
        </div>
      )}

      {project.description || project.credits ? (
        <section className="project-body">
          {project.description ? (
            <>
              <h2 className="eyebrow project-body__label">The project</h2>
              <div className="project-body__text">
                {project.description.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </>
          ) : null}
          {project.credits ? (
            <>
              <h2 className="eyebrow project-body__label credits">Credits</h2>
              <dl className="credits credits__list">
                {project.credits.map((c) => (
                  <div key={c.role} className="credits__row">
                    <dt className="eyebrow">{c.role}</dt>
                    <dd>{c.name}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}
        </section>
      ) : null}

      {project.gallery.length > 0 ? (
        <section className="gallery" aria-label="Gallery">
          {project.gallery.map((img, i) => (
            <figure key={img.src} className={`gallery__item${isWide(img) ? " gallery__item--wide" : ""}`}>
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                sizes={isWide(img) ? "100vw" : "(max-width: 760px) 100vw, 50vw"}
                className="h-auto w-full"
              />
              {i === 0 && project.caption ? <figcaption className="gallery__caption">{project.caption}</figcaption> : null}
            </figure>
          ))}
        </section>
      ) : null}

      <PrevNext prev={prev} next={next} />
    </article>
  );
}
