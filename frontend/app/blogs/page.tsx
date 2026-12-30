/* eslint-disable @next/next/no-img-element -- covers are served as they were uploaded */
import type { Metadata } from 'next';
import Link from 'next/link';
import SiteNav from '@/components/SiteNav';
import { formatDate, readingMinutes } from '@/lib/blog';
import { publishedPosts } from '@/lib/blog-store';

const title = 'Blogs | Sachin Suresh';
const description = 'Notes on the AI systems I build, and what I learn along the way.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: '/blogs', images: '/opengraph-image' },
  twitter: { card: 'summary_large_image', title, description, images: '/opengraph-image' },
};

// Saving a post refreshes this page at once; this is only a safety net
export const revalidate = 300;

export default async function Blogs() {
  const posts = await publishedPosts();
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteNav />
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-24 sm:px-8 sm:pt-28 md:pt-32">
        <h1 className="display text-4xl text-fg sm:text-6xl">Blogs</h1>
        <p className="mt-3 text-lg text-muted">{description}</p>

        {posts.length === 0 && <p className="mt-12 border-t border-line pt-6 text-muted">No posts yet.</p>}
        <ul className="mt-10 space-y-12 md:mt-14 md:space-y-14">
          {posts.map((p, i) => (
            <li key={p.id}>
              <Link href={`/blogs/${p.slug}`} className="group grid gap-5 md:grid-cols-[1.4fr_1fr] md:gap-9">
                {p.cover_url && (
                  <img
                    src={p.cover_url}
                    alt=""
                    loading={i === 0 ? 'eager' : 'lazy'}
                    className="aspect-[1200/630] w-full rounded-md border border-line object-cover"
                  />
                )}
                <div className={p.cover_url ? '' : 'md:col-span-2'}>
                  <h2 className="text-2xl text-fg transition-colors [overflow-wrap:anywhere] group-hover:text-accent">{p.title}</h2>
                  <p className="mt-2.5 text-muted">{p.summary}</p>
                  <p className="mt-3.5 text-sm text-muted">
                    {p.published_at && formatDate(p.published_at)} · {readingMinutes(p.body)} min read
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
