import type {Metadata} from "next";
import {VeilPanels} from "@/components/veil-panels";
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
      <VeilPanels items={work} layout="bands" />
    </>
  );
}
