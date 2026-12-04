import Image from "next/image";
import Link from "next/link";
import {focus, type Project} from "@/content/site";

function Panel({project, label}: {project: Project; label: string}) {
  return (
    <Link href={`/work/${project.slug}`} className="prev-next__panel" data-tone={project.tone}>
      <Image src={project.cover.src} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" className="prev-next__img" style={{objectPosition: focus(project.cover)}} />
      <span className="prev-next__colour" style={{background: project.colour}} aria-hidden />
      <span className="prev-next__shade" aria-hidden />
      <span className="eyebrow">{label}</span>
      <span className="prev-next__title">{project.title}</span>
    </Link>
  );
}

export function PrevNext({prev, next}: {prev: Project; next: Project}) {
  return (
    <nav className="prev-next" aria-label="More projects">
      <Panel project={prev} label="← Previous" />
      <Panel project={next} label="Next →" />
    </nav>
  );
}
