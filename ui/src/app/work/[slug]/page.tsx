import type {Metadata} from "next";
import Image from "next/image";
import {notFound} from "next/navigation";
import {Suspense} from "react";
import {PrevNext} from "@/components/prev-next";
import {Gallery, pad, ProjectBody, ProjectHead} from "@/components/project-sections";
import {SubProjectBands} from "@/components/sub-project-bands";
import {getProject, getProjects, projectNeighbour, subProjectHref} from "@/content/data";
import {focus} from "@/content/site";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({slug: p.slug}));
}

export async function generateMetadata({params}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const {slug} = await params;
  const found = await getProject(slug);
  return found ? {title: found.project.title} : {};
}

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

  return (
    <article>
      <ProjectHead
        eyebrow={
          <>
            Project&nbsp;&nbsp;{pad(number)} / {pad(total)}
          </>
        }
        title={project.title}
        tags={project.tags}
      />

      {project.subProjects ? (
        <SubProjectBands
          label={project.subProjects.label}
          bands={project.subProjects.items.map((s) => ({
            title: s.title,
            colour: s.colour,
            tone: s.tone,
            image: s.image,
            href: subProjectHref(project, s),
            links: s.links,
          }))}
        />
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

      <ProjectBody description={project.description} credits={project.credits} />
      <Gallery images={project.gallery} caption={project.caption} />
      <PrevNext prev={projectNeighbour(prev)} next={projectNeighbour(next)} />
    </article>
  );
}
