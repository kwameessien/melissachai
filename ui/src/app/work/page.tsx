import type {Metadata} from "next";
import {SubProjectBands} from "@/components/sub-project-bands";
import {getWork} from "@/content/data";

export const metadata: Metadata = {
  title: "Work",
};

export default async function WorkPage() {
  const work = await getWork();
  return (
    <>
      <header className="work-head">
        <h1 className="eyebrow">Work</h1>
        <p className="eyebrow">
          {String(work.length).padStart(2, "0")} {work.length === 1 ? "project" : "projects"}
        </p>
      </header>
      <SubProjectBands
        label="Projects"
        showLabel={false}
        bands={work.map(({project: p}) => ({
          title: p.title,
          colour: p.colour,
          tone: p.tone,
          image: p.cover,
          href: `/work/${p.slug}`,
        }))}
      />
    </>
  );
}
