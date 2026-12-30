// Server only: talks to Supabase with the secret key, which must never reach the browser.
import { createClient } from '@supabase/supabase-js';
import type { Post, PostInput } from '@/lib/blog';

const BUCKET = 'blog';

export const blogConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

function db() {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY to use the blog.');
  // Supabase's dashboard also shows this address ending in /rest/v1/, which the client adds itself
  return createClient(new URL(url).origin, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function publishedPosts(): Promise<Post[]> {
  if (!blogConfigured()) return [];
  const { data, error } = await db().from('posts').select('*').eq('status', 'published').order('published_at', { ascending: false });
  if (error) {
    // Don't fail a deploy over it. At runtime, throwing keeps the last good copy of the page being served.
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.warn('Blog posts unavailable during build:', error.message);
      return [];
    }
    throw new Error(`Couldn't load posts: ${error.message}`);
  }
  return data;
}

export async function publishedPost(slug: string): Promise<Post | null> {
  if (!blogConfigured()) return null;
  const { data, error } = await db().from('posts').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
  if (error) throw new Error(`Couldn't load the post: ${error.message}`);
  return data;
}

// Everything below is for the signed-in owner. Callers check the session first.

export async function allPosts(): Promise<Post[]> {
  const { data, error } = await db().from('posts').select('*').order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function postById(id: string): Promise<Post | null> {
  const { data, error } = await db().from('posts').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export class SlugTaken extends Error {}

export async function savePost(input: PostInput, existing: Post | null): Promise<Post> {
  const now = new Date().toISOString();
  const row = {
    ...input,
    updated_at: now,
    // The first publish sets the date; later edits and unpublishing keep it
    published_at: existing?.published_at ?? (input.status === 'published' ? now : null),
  };
  const table = db().from('posts');
  const query = existing ? table.update(row).eq('id', existing.id) : table.insert(row);
  const { data, error } = await query.select().single();
  if (error?.code === '23505') throw new SlugTaken();
  if (error) throw new Error(error.message);
  return data;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await db().from('posts').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/** A one-time URL the browser can upload one file to, and the public address it will have. */
export async function signUpload(path: string): Promise<{ uploadUrl: string; publicUrl: string }> {
  const bucket = db().storage.from(BUCKET);
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) throw new Error(error.message);
  return { uploadUrl: data.signedUrl, publicUrl: bucket.getPublicUrl(path).data.publicUrl };
}
