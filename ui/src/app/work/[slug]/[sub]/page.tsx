import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {Suspense} from "react";
import {PrevNext} from "@/components/prev-next";
import {Gallery, ProjectBody, ProjectHead, ProjectVideo, SubEyebrow} from "@/components/project-sections";
import {getProjects, getSubProject, projectHref, subPages} from "@/content/data";

export async function generateStaticParams() {
  const projects = await getProjects();
  const params = projects.flatMap((p) => subPages(p).map(({sub}) => ({slug: p.slug, sub: sub.slug!})));
  // Cache Components needs at least one entry; with no sub-project pages in Sanity this one just 404s.
  return params.length > 0 ? params : [{slug: "_", sub: "_"}];
}

export async function generateMetadata({params}: PageProps<"/work/[slug]/[sub]">): Promise<Metadata> {
  const {slug, sub} = await params;
  const found = await getSubProject(slug, sub);
  return found ? {title: `${found.sub.title} · ${found.project.title}`} : {};
}

export default function SubProjectPage({params}: PageProps<"/work/[slug]/[sub]">) {
  return (
    <Suspense fallback={<div className="project-head" aria-busy />}>
      {params.then(({slug, sub}) => (
        <SubProjectContent slug={slug} subSlug={sub} />
      ))}
    </Suspense>
  );
}

async function SubProjectContent({slug, subSlug}: {slug: string; subSlug: string}) {
  const found = await getSubProject(slug, subSlug);
  if (!found) notFound();
  const {project, sub, number, total, prev, next} = found;

  return (
    <article>
      <ProjectHead
        eyebrow={<SubEyebrow href={projectHref(project)} project={project.title} number={number} total={total} />}
        title={sub.title}
        tags={sub.tags ?? project.tags}
      />
      {sub.video ? <ProjectVideo src={sub.video} poster={sub.image} title={sub.title} colour={sub.colour} next={next} /> : null}
      <ProjectBody description={sub.description} credits={sub.credits} />
      <Gallery images={sub.gallery ?? []} />
      <PrevNext prev={prev} next={next} label={`More from ${project.title}`} />
    </article>
  );
}
