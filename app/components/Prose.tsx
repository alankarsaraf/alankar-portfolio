import { Fragment } from "react";

// A small, safe subset of Markdown: ## headings, - bullets, paragraphs and [links](https://...).
function inline(s: string) {
  return s.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\))/).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    return m ? <a key={i} href={m[2]} target="_blank" rel="noreferrer">{m[1]}</a> : <Fragment key={i}>{part}</Fragment>;
  });
}

export default function Prose({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  let para: string[] = [];
  const flush = () => {
    const key = out.length;
    if (list.length) out.push(<ul key={key}>{list.map((x, i) => <li key={i}>{inline(x)}</li>)}</ul>);
    if (para.length) out.push(<p key={`${key}p`}>{inline(para.join(" "))}</p>);
    list = [];
    para = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("## ")) { flush(); out.push(<h2 key={out.length}>{line.slice(3)}</h2>); }
    else if (line.startsWith("- ")) { if (para.length) flush(); list.push(line.slice(2)); }
    else if (!line) flush();
    else { if (list.length) flush(); para.push(line); }
  }
  flush();
  return <div className="prose">{out}</div>;
}
