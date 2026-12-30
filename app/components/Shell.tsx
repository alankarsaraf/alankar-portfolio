import Link from "next/link";
import { site } from "../content";

const pages = [["/", "Home"], ["/projects", "Projects"], ["/blog", "Blog"], ["/contact", "Contact"]];

export default function Shell({ at, children }: { at: string; children: React.ReactNode }) {
  return (
    <div className="site" data-look={site.home.background}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap">
          <Link className="name" href="/">{site.me.name}</Link>
          <nav aria-label="Main">
            {pages.map(([href, label]) => (
              <Link key={href} href={href} aria-current={href === at ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="wrap">
        <span>© 2026 {site.me.name}, {site.me.place}</span>
        <span>
          {site.me.linkedin && <a href={site.me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          {site.me.github && <a href={site.me.github} target="_blank" rel="noreferrer">GitHub</a>}
        </span>
      </footer>
    </div>
  );
}
