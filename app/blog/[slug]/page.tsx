import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { minutes, when } from "../../components/Posts";
import Prose from "../../components/Prose";
import Shell from "../../components/Shell";
import { site } from "../../content";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => site.posts.find((p) => p.slug === slug && !p.link);

export const generateStaticParams = () => site.posts.filter((p) => !p.link).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  return p ? { title: `${p.title}, ${site.me.name}`, description: p.summary } : {};
}

export default async function PostPage({ params }: Props) {
  const p = find((await params).slug);
  if (!p) notFound();
  return (
    <Shell at="/blog">
      <article className="wrap page post">
        <p><Link href="/blog">All posts</Link></p>
        <h1>{p.title}</h1>
        <p className="muted meta">{when(p.date)}, {minutes(p.body)} min read</p>
        <div className={p.image ? "withpic" : ""}>
          <Prose text={p.body} />
          {p.image && (
            <a className="postpic" href={p.image} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.imageAlt} />
              Open the full picture
            </a>
          )}
        </div>
      </article>
    </Shell>
  );
}
