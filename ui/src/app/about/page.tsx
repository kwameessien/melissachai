import type {Metadata} from "next";
import Image from "next/image";
import {AboutLists} from "@/components/about-lists";
import {getAbout} from "@/content/data";
import {focus} from "@/content/site";

export const metadata: Metadata = {
  title: "About",
};

export default async function AboutPage() {
  const about = await getAbout();

  return (
    <>
      <section className="about-page">
        {about.portrait ? (
          <div className="about-page__portrait">
            <Image
              src={about.portrait.src}
              alt={about.portrait.alt}
              fill
              sizes="(max-width: 760px) 100vw, (max-width: 1536px) 480px, 32vw"
              className="object-cover"
              style={{objectPosition: focus(about.portrait)}}
              preload
            />
          </div>
        ) : (
          <div />
        )}
        <div>
          <h1 className="eyebrow">About</h1>
          <p className="about-page__bio">{about.bio}</p>
          <AboutLists about={about} className="about-page__lists" />
        </div>
      </section>

      <section id="contact" className="contact" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="eyebrow">
          Contact
        </h2>
        <p className="contact__lede">For projects, collaborations and commissions —</p>
        <a href={`mailto:${about.email}`} className="contact__email link-underline">
          {about.email}
        </a>
        {about.instagram ? (
          <a href={about.instagram.url} target="_blank" rel="noreferrer" className="contact__ig">
            Instagram — {about.instagram.handle}
          </a>
        ) : null}
      </section>
    </>
  );
}
