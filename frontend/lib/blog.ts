// Blog types and pure helpers, shared by the server and the editor.

export interface Post {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  cover_url: string | null;
  cover_alt: string;
  status: 'draft' | 'published';
  published_at: string | null;
  updated_at: string;
}

export type PostInput = Pick<Post, 'slug' | 'title' | 'summary' | 'body' | 'cover_url' | 'cover_alt' | 'status'>;

export const MAX_UPLOAD_MB = 50;

/** Allowed uploads and the extension each is stored under. SVG is left out because it can carry scripts. */
export const MEDIA_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const slugify = (title: string) =>
  title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Uploads carry their size in the name (…_1200x630.png), so pages can reserve the space before the file loads. */
export function mediaSize(url: string): { width: number; height: number } | undefined {
  const m = url.match(/_(\d{1,5})x(\d{1,5})\.\w+$/);
  return m ? { width: Number(m[1]), height: Number(m[2]) } : undefined;
}

/** Longest side of the copy of the cover that link previews get. */
export const SHARE_MAX_PX = 1200;

/** The Open Graph image for a post: its cover, by way of share.jpg. Undefined without a cover. */
export function shareImage(post: Pick<Post, 'slug' | 'title' | 'cover_url' | 'cover_alt'>) {
  if (!post.cover_url) return undefined;
  // Apps remember previews by address, so a new cover needs a new one
  const version = post.cover_url.split('/').pop()!.replace(/[^a-z0-9]/gi, '').slice(0, 12);
  const size = mediaSize(post.cover_url);
  const scale = size ? Math.min(1, SHARE_MAX_PX / Math.max(size.width, size.height)) : 1;
  return {
    url: `/blogs/${post.slug}/share.jpg?v=${version}`,
    type: 'image/jpeg',
    alt: post.cover_alt || post.title,
    ...(size && { width: Math.round(size.width * scale), height: Math.round(size.height * scale) }),
  };
}

export const isVideo = (url: string) => /\.(mp4|webm)$/i.test(url.split(/[?#]/)[0]);

export function youtubeId(url: string): string | undefined {
  return url.match(/^https:\/\/(?:www\.youtube\.com\/watch\?v=|youtu\.be\/|www\.youtube\.com\/shorts\/)([\w-]{11})/)?.[1];
}

/** Checks a post sent by the editor. Returns the clean values, or a message to show. */
export function parsePost(value: unknown): PostInput | string {
  if (!value || typeof value !== 'object') return 'Nothing to save.';
  const v = value as Record<string, unknown>;
  const text = (key: string) => (typeof v[key] === 'string' ? (v[key] as string).trim() : '');

  const post: PostInput = {
    slug: text('slug'),
    title: text('title'),
    summary: text('summary'),
    body: text('body'),
    cover_url: text('cover_url') || null,
    cover_alt: text('cover_alt'),
    status: v.status === 'published' ? 'published' : 'draft',
  };

  if (!post.title || post.title.length > 150) return 'Add a title of up to 150 characters.';
  if (!SLUG.test(post.slug) || post.slug.length > 80) return 'The link can only use lowercase letters, numbers and single dashes.';
  if (post.summary.length > 300) return 'Keep the summary under 300 characters.';
  if (post.body.length > 200_000) return 'This post is too long to save.';
  if (post.cover_url && !post.cover_url.startsWith('https://')) return 'The cover needs an https link.';
  if (post.status === 'published' && (!post.summary || !post.body)) return 'Add a summary and some text before publishing.';
  return post;
}
