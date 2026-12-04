"use client";

import Link from "next/link";
import {useEffect, useState} from "react";
import type {About, Project} from "@/content/site";

export function SiteHeader({projects, about}: {projects: Project[]; about: About}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="site-header">
        <Link href="/#work" className="site-header__work link-underline justify-self-start">
          Work
        </Link>
        <Link href="/" className="site-header__name">
          Melissa Chai
        </Link>
        <nav className="site-header__right" aria-label="Main">
          <Link href="/about" className="link-underline">
            About
          </Link>
          <Link href="/about#contact" className="link-underline">
            Contact
          </Link>
        </nav>
        <button
          type="button"
          className="site-header__menu-btn justify-self-end"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      {open ? (
        <div
          id="mobile-menu"
          className="mobile-menu"
          onClick={(e) => {
            // Any link tapped inside the menu closes it.
            if ((e.target as HTMLElement).closest("a")) close();
          }}
        >
          <p className="eyebrow">Work</p>
          <ul className="mobile-menu__list">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="mobile-menu__item">
                  <span className="mobile-menu__swatch" style={{background: p.colour}} aria-hidden />
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mobile-menu__rule" />
          <Link href="/about" className="mobile-menu__item">
            About
          </Link>
          <Link href="/about#contact" className="mobile-menu__item">
            Contact
          </Link>
          <div className="mobile-menu__contact">
            <a href={`mailto:${about.email}`}>{about.email}</a>
            {about.instagram ? (
              <a href={about.instagram.url} target="_blank" rel="noreferrer">
                Instagram — {about.instagram.handle}
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
