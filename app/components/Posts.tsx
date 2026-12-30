import Link from "next/link";
import type { Post } from "../../lib/types";

export const when = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const minutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));

export default function Posts({ posts }: { posts: Post[] }) {
  return (
    <div className="posts">
      {posts.map((p) => (
        <article key={p.slug}>
          <p className="muted">{when(p.date)}{!p.link && `, ${minutes(p.body)} min read`}</p>
          <div>
            <h3>{p.link ? <a href={p.link} target="_blank" rel="noreferrer">{p.title}</a> : <Link href={`/blog/${p.slug}`}>{p.title}</Link>}</h3>
            <p>{p.summary}</p>
            {p.tags.length > 0 && <p className="muted">{p.tags.join(", ")}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
