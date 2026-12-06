"use client";

import Image from "next/image";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState, type ReactNode} from "react";
import {focus, type BandLink, type Img, type Tone} from "@/content/site";

export type Band = {title: string; colour: string; tone: Tone; image: Img; href?: string; links?: BandLink[]};

/**
 * Sub-project bands. On hover a band's colour fades to show its photograph; a band with its own page
 * links there. On touch screens the first tap reveals the photo, the second opens the page. A band's
 * own links (e.g. Instagram posts) sit on its right; on a band that is itself a link they sit beside it,
 * since links can't nest.
 */
export function SubProjectBands({label, bands, showLabel = true}: {label: string; bands: Band[]; showLabel?: boolean}) {
  const [current, setCurrent] = useState<number | null>(null);
  const router = useRouter();
  const isTouch = () => typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

  return (
    <section className="bands" aria-label={label}>
      {showLabel ? <p className="eyebrow bands__label">{label}</p> : null}
      <ul>
        {bands.map((b, i) => {
          const isCurrent = current === i;
          const content: ReactNode = (
            <>
              <Image src={b.image.src} alt={b.image.alt} fill sizes="100vw" className="band__img" style={{objectPosition: focus(b.image)}} />
              <span className="band__colour" style={{background: b.colour}} aria-hidden />
              <span className="band__shade" aria-hidden />
              <span className="band__num">{String(i + 1).padStart(2, "0")}</span>
              <span className="band__title">{b.title}</span>
              {b.href ? <span className="band__hint">Tap again to open →</span> : null}
              {!b.href ? <BandLinks links={b.links} /> : null}
            </>
          );
          const shared = {
            className: "band",
            "data-tone": b.tone,
            "data-current": isCurrent,
            onBlur: () => setCurrent((c) => (c === i ? null : c)),
          };
          return (
            <li key={`${b.title}-${i}`}>
              {b.href ? (
                <Link
                  href={b.href}
                  {...shared}
                  onClick={(e) => {
                    if (isTouch() && !isCurrent) {
                      e.preventDefault();
                      setCurrent(i);
                      router.prefetch(b.href!);
                    }
                  }}
                >
                  {content}
                </Link>
              ) : (
                <div {...shared} tabIndex={0} onClick={() => setCurrent(i)}>
                  {content}
                </div>
              )}
              {b.href ? <BandLinks links={b.links} /> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BandLinks({links}: {links?: BandLink[]}) {
  if (!links?.length) return null;
  return (
    <ul className="band__links">
      {links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noopener noreferrer">
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
