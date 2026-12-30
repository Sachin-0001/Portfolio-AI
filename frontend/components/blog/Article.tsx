/* eslint-disable @next/next/no-img-element -- GIFs and Supabase files are served as they are */
import Image from 'next/image';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { formatDate, isVideo, mediaSize, readingMinutes, youtubeId, type Post } from '@/lib/blog';
import { AVATAR_URL, portfolio } from '@/lib/portfolio';

/** Picture, GIF, video or YouTube link, with an optional caption and a link to where it came from. */
function Media({ src, alt, caption, source }: { src: string; alt: string; caption?: string; source?: string }) {
  const youtube = youtubeId(src);
  return (
    <figure>
      {youtube ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtube}`}
          title={alt || 'YouTube video'}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          className="aspect-video w-full"
        />
      ) : isVideo(src) ? (
        <video src={src} aria-label={alt || undefined} controls playsInline preload="metadata" {...mediaSize(src)} />
      ) : (
        <img src={src} alt={alt} loading="lazy" {...mediaSize(src)} />
      )}
      {(caption || source) && (
        <figcaption>
          {caption} {source && <a href={source} target="_blank" rel="noopener noreferrer">Source: {hostOf(source)}</a>}
        </figcaption>
      )}
    </figure>
  );
}

const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, '') : url);

type Node = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: Node[] };

const isImage = (n: Node) => n.tagName === 'img';
/** `[![alt](file "caption")](source)`: a picture whose link is its source. */
const linkedImage = (n: Node) => (n.tagName === 'a' && n.children?.length === 1 && isImage(n.children[0]) ? n.children[0] : undefined);

const media = (img: Node, source?: string) => (
  <Media
    src={String(img.properties?.src ?? '')}
    alt={String(img.properties?.alt ?? '')}
    caption={img.properties?.title ? String(img.properties.title) : undefined}
    source={source}
  />
);

const components: Components = {
  // The post title is the page's only h1
  h1: ({ children }) => <h2>{children}</h2>,
  // A figure can't sit inside a paragraph
  p: ({ node, children }) =>
    (node?.children as Node[]).some(n => isImage(n) || linkedImage(n)) ? <div>{children}</div> : <p>{children}</p>,
  img: ({ node }) => media(node as Node),
  a: ({ node, href, children }) => {
    const img = linkedImage(node as Node);
    if (img) return media(img, href);
    const external = /^https?:/.test(href ?? '');
    return (
      <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
        {children}
      </a>
    );
  },
};

/** A post as readers see it. The editor's preview uses it too. */
export default function Article({ post }: { post: Pick<Post, 'title' | 'body' | 'cover_url' | 'cover_alt' | 'published_at'> }) {
  return (
    <article>
      <h1 className="display text-[2rem] text-fg [overflow-wrap:anywhere] sm:text-5xl">{post.title || 'Untitled'}</h1>
      <div className="mt-5 flex items-center gap-3">
        <Image src={AVATAR_URL} alt="" width={40} height={40} className="h-10 w-10 rounded-full" />
        <div className="text-sm leading-snug">
          <p className="font-semibold text-fg">{portfolio.profile.name}</p>
          <p className="text-muted">
            {post.published_at ? formatDate(post.published_at) : 'Not published yet'} · {readingMinutes(post.body)} min read
          </p>
        </div>
      </div>
      {post.cover_url && (
        <img
          src={post.cover_url}
          alt={post.cover_alt}
          fetchPriority="high"
          {...mediaSize(post.cover_url)}
          className="mt-7 h-auto w-full rounded-md"
        />
      )}
      <div className="prose article mt-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {post.body}
        </ReactMarkdown>
      </div>
    </article>
  );
}
