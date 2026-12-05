"use client";

import Image from "next/image";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect, useState} from "react";
import {focus, type Project} from "@/content/site";

/**
 * Home hero: one colour panel per project. On hover that panel opens to show its photograph
 * while the others squash into strips. On touch screens the first tap reveals a project, the second opens it.
 */
export function VeilPanels({projects}: {projects: Project[]}) {
  const [current, setCurrent] = useState<string | null>(null);
  const router = useRouter();

  // With cacheComponents, Next keeps this page's state while another route is shown and restores
  // it on Back. Effects are torn down when the page is hidden, so close any open panel then;
  // otherwise the project just visited is still open on return, without a hover.
  useEffect(() => () => setCurrent(null), []);

  // Two-tap behaviour applies on touch screens and whenever the stacked (mobile) layout is shown.
  const isTouch = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: none), (max-width: 760px)").matches;

  return (
    <section
      id="work"
      className="veil"
      aria-label="Projects"
      data-active={current !== null}
      onMouseLeave={() => {
        if (!isTouch()) setCurrent(null);
      }}
    >
      {projects.map((p, i) => {
        const href = `/work/${p.slug}`;
        const isCurrent = current === p.slug;
        return (
          <Link
            key={p.slug}
            href={href}
            className="veil__panel"
            data-tone={p.tone}
            data-current={isCurrent}
            onMouseEnter={() => {
              if (!isTouch()) setCurrent(p.slug);
            }}
            onFocus={() => setCurrent(p.slug)}
            onBlur={() => {
              if (!isTouch()) setCurrent(null);
            }}
            onClick={(e) => {
              if (isTouch() && !isCurrent) {
                e.preventDefault();
                setCurrent(p.slug);
                router.prefetch(href);
              }
            }}
          >
            <Image
              src={p.cover.src}
              alt={p.cover.alt}
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
              className="veil__img"
              style={{objectPosition: focus(p.cover)}}
              loading={i < 3 ? "eager" : "lazy"}
            />
            <span className="veil__colour" style={{background: p.colour}} aria-hidden />
            <span className="veil__shade" aria-hidden />
            <span className="veil__num">{String(i + 1).padStart(2, "0")}</span>
            <span className="veil__caption">
              <span className="veil__title">{p.title}</span>
              <span className="veil__roles">{p.roles}</span>
            </span>
            <span className="veil__hint">Tap again to open →</span>
          </Link>
        );
      })}
    </section>
  );
}
