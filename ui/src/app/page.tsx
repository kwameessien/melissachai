import {AboutLists} from "@/components/about-lists";
import {VeilPanels} from "@/components/veil-panels";
import {getAbout, getFeatured} from "@/content/data";

export default async function Home() {
  const [featured, about] = await Promise.all([getFeatured(), getAbout()]);
  return (
    <>
      <h1 className="sr-only">Melissa Chai — Creative Producer</h1>
      <VeilPanels items={featured} />
      <section className="about" aria-labelledby="home-about">
        <h2 id="home-about" className="eyebrow">
          About
        </h2>
        <p className="about__bio">{about.bio}</p>
        <AboutLists about={about} />
      </section>
    </>
  );
}
