import { NextRequest, NextResponse } from 'next/server';
import type { Post } from '@/lib/blog';
import { failed, refreshPages, save } from '@/lib/blog-api';
import { deletePost, postById } from '@/lib/blog-store';
import { refuseUnlessOwner } from '@/lib/session';

type Context = { params: Promise<{ id: string }> };

async function withPost(request: NextRequest, { params }: Context, run: (post: Post) => Promise<NextResponse>) {
  const refusal = await refuseUnlessOwner(request);
  if (refusal) return refusal;
  try {
    const post = await postById((await params).id);
    return post ? await run(post) : NextResponse.json({ error: 'That post no longer exists.' }, { status: 404 });
  } catch (error) {
    return failed(error);
  }
}

export const PUT = (request: NextRequest, context: Context) => withPost(request, context, post => save(request, post));

export const DELETE = (request: NextRequest, context: Context) =>
  withPost(request, context, async post => {
    await deletePost(post.id);
    refreshPages(post.slug);
    return NextResponse.json({ deleted: true });
  });
