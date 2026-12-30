import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import Article from '@/components/blog/Article';
import AuthorBio from '@/components/blog/AuthorBio';
import { ArrowLeft } from '@/components/Icons';
import SiteNav from '@/components/SiteNav';
import { publishedPost } from '@/lib/blog-store';
import { portfolio } from '@/lib/portfolio';

type Props = { params: Promise<{ slug: string }> };

// Built on the first visit, then cached. Saving a post refreshes it at once; the timer is only a safety net
export const revalidate = 300;
export const generateStaticParams = () => [];

const getPost = cache(publishedPost);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: 'Post not found | Sachin Suresh' };
  const { title, summary: description } = post;
  const images = post.cover_url ? [{ url: post.cover_url, alt: post.cover_alt || title }] : '/opengraph-image';
  return {
    title: `${title} | ${portfolio.profile.name}`,
    description,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      type: 'article',
      title,
      description,
      url: `/blogs/${post.slug}`,
      images,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [portfolio.profile.name],
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteNav />
      <main className="mx-auto max-w-[45rem] px-4 pb-24 pt-24 sm:px-5 sm:pt-28">
        <Article post={post} />
        <AuthorBio />
        <Link href="/blogs" className="mt-10 inline-flex min-h-11 items-center gap-2 text-accent underline-offset-4 hover:underline">
          <ArrowLeft className="h-4 w-4" /> All posts
        </Link>
      </main>
    </div>
  );
}
