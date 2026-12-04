import type {About} from "@/content/site";

export function AboutLists({about, className = "about__lists"}: {about: About; className?: string}) {
  return (
    <div className={className}>
      <div>
        <h2 className="eyebrow">Specialties</h2>
        <ul className="about__list">
          {about.specialties.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="eyebrow">Interests</h2>
        <ul className="about__list about__list--italic">
          {about.interests.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
