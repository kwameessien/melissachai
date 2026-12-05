import Image from "next/image";
import Link from "next/link";
import {focus} from "@/content/site";
import type {Neighbour} from "@/content/data";

function Panel({to, label}: {to: Neighbour; label: string}) {
  return (
    <Link href={to.href} className="prev-next__panel" data-tone={to.tone}>
      <Image src={to.image.src} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" className="prev-next__img" style={{objectPosition: focus(to.image)}} />
      <span className="prev-next__colour" style={{background: to.colour}} aria-hidden />
      <span className="prev-next__shade" aria-hidden />
      <span className="eyebrow">{label}</span>
      <span className="prev-next__title">{to.title}</span>
    </Link>
  );
}

export function PrevNext({prev, next, label = "More projects"}: {prev: Neighbour; next: Neighbour; label?: string}) {
  return (
    <nav className="prev-next" aria-label={label}>
      <Panel to={prev} label="← Previous" />
      <Panel to={next} label="Next →" />
    </nav>
  );
}
