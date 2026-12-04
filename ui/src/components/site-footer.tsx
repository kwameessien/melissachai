import {footerTiles, type About} from "@/content/site";

export function SiteFooter({about}: {about: About}) {
  const last = footerTiles.length - 1;
  return (
    <footer className="site-footer">
      {footerTiles.map((colour, i) => {
        const style = {background: colour};
        if (i === 0) {
          return (
            <a key={i} href={`mailto:${about.email}`} className="site-footer__tile link-underline" style={style}>
              Email
            </a>
          );
        }
        if (i === 1 && about.instagram) {
          return (
            <a
              key={i}
              href={about.instagram.url}
              target="_blank"
              rel="noreferrer"
              className="site-footer__tile"
              style={style}
            >
              Instagram
            </a>
          );
        }
        if (i === last) {
          return (
            <p key={i} className="site-footer__tile site-footer__tile--light" style={style}>
              © 2026 Melissa Chai
            </p>
          );
        }
        return <div key={i} className="site-footer__tile" style={style} aria-hidden />;
      })}
    </footer>
  );
}
