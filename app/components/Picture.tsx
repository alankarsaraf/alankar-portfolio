import type { Project } from "../../lib/types";

const boxes = (n: number, on = n) =>
  Array.from({ length: n }, (_, i) => <i key={i} className={i < on ? "on" : ""} />);

/** The screenshot if there is one, else the drawn picture, else the project's steps, else its name. */
export default function Picture({ p, tone = 0 }: { p: Project; tone?: number }) {
  const cls = `pic ${["violet", "lilac", "yellow", "plum"][tone % 4]}`;
  // eslint-disable-next-line @next/next/no-img-element
  if (p.image) return <img className="shot" src={p.image} alt={`Screenshot of ${p.name}`} />;

  if (p.picture === "squares") {
    const cols = p.total % 9 === 0 ? 9 : p.total <= 10 ? 5 : 10;
    return (
      <div className={cls}>
        <div className="cells" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>{boxes(p.total, p.value)}</div>
        <p>{p.caption}</p>
      </div>
    );
  }
  if (p.picture === "bar")
    return (
      <div className={cls}>
        <div className="effort">
          <span>Before</span><b style={{ width: "100%" }} />
          <span>After, {p.value}% less</span><b className="after" style={{ width: `${Math.max(1, 100 - p.value)}%` }} />
        </div>
        <p>{p.caption}</p>
      </div>
    );
  if (p.picture === "flags")
    return <div className={cls}><div className="flags">{boxes(p.value)}</div><p>{p.caption}</p></div>;
  if (p.flow.length) return <div className={cls}><Flow p={p} /></div>;
  return <div className={cls}><strong>{p.name}</strong></div>;
}

export function Flow({ p }: { p: Project }) {
  if (!p.flow.length) return null;
  return <ol className="flow" aria-label={`How ${p.name} works`}>{p.flow.map((f) => <li key={f}>{f}</li>)}</ol>;
}
