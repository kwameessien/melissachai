"use client";

import Image from "next/image";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect, useState} from "react";
import type {Numbered} from "@/content/data";
import {focus} from "@/content/site";

/**
 * One colour panel per project. On hover that panel opens to show its photograph.
 * "panels" (home): side by side on desktop, the others squash into strips.
 * "bands" (Work page): full-width rows at every size, so the list can grow.
 * On touch screens and in the stacked mobile layout, the first tap reveals a project, the second opens it.
 */
export function VeilPanels({items, layout = "panels"}: {items: Numbered[]; layout?: "panels" | "bands"}) {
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
      className={layout === "bands" ? "veil veil--bands" : "veil"}
      aria-label="Projects"
      data-active={current !== null}
      onMouseLeave={() => {
        if (!isTouch()) setCurrent(null);
      }}
    >
      {items.map(({project: p, number}, i) => {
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
            onFocus={(e) => {
              // Keyboard focus only. A tap also focuses the link just before its click, and opening
              // the panel then would make the first tap follow the link instead of revealing it.
              if (e.currentTarget.matches(":focus-visible")) setCurrent(p.slug);
            }}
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
              sizes={layout === "bands" ? "100vw" : "(max-width: 760px) 100vw, 50vw"}
              className="veil__img"
              style={{objectPosition: focus(p.cover)}}
              loading={i < 3 ? "eager" : "lazy"}
            />
            <span className="veil__colour" style={{background: p.colour}} aria-hidden />
            <span className="veil__shade" aria-hidden />
            <span className="veil__num">{String(number).padStart(2, "0")}</span>
            <span className="veil__caption">
              <span className="veil__title">{p.title}</span>
              <span className="veil__roles">{p.roles}</span>
            </span>
            <span className="veil__hint" aria-hidden>
              <span className="veil__hint-touch">Tap again to open →</span>
              <span className="veil__hint-hover">View project →</span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
