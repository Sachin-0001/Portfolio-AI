// Server only: what the create and edit routes share.
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { parsePost, type Post } from '@/lib/blog';
import { savePost, SlugTaken } from '@/lib/blog-store';

/** Public pages are cached, so changes have to refresh them. */
export function refreshPages(...slugs: string[]) {
  revalidatePath('/blogs');
  for (const slug of new Set(slugs)) revalidatePath(`/blogs/${slug}`);
}

export function failed(error: unknown) {
  console.error('Blog request failed:', error instanceof Error ? error.message : error);
  return NextResponse.json({ error: 'The blog storage didn’t respond. Your text is still here, so try again.' }, { status: 502 });
}

export async function save(request: Request, existing: Post | null) {
  const input = parsePost(await request.json().catch(() => null));
  if (typeof input === 'string') return NextResponse.json({ error: input }, { status: 400 });
  try {
    const post = await savePost(input, existing);
    refreshPages(post.slug, existing?.slug ?? post.slug);
    return NextResponse.json({ post });
  } catch (error) {
    if (error instanceof SlugTaken) return NextResponse.json({ error: 'Another post already uses that link.' }, { status: 409 });
    return failed(error);
  }
}
