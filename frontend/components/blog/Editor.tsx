'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Article from '@/components/blog/Article';
import { ArrowLeft } from '@/components/Icons';
import { MEDIA_TYPES, slugify, type Post, type PostInput } from '@/lib/blog';
import { upload } from '@/lib/upload';

const EMPTY: PostInput = { slug: '', title: '', summary: '', body: '', cover_url: null, cover_alt: '', status: 'draft' };
const NO_MEDIA = { url: '', alt: '', caption: '', source: '' };
const ALL_TYPES = Object.keys(MEDIA_TYPES);
const IMAGE_TYPES = ALL_TYPES.filter(t => t.startsWith('image/')).join(',');

const field =
  'w-full rounded border border-line-strong bg-surface px-3 py-2.5 text-base text-fg placeholder:text-muted focus:border-accent focus:outline-none';
const button = 'inline-flex min-h-11 items-center justify-center rounded px-4 transition-colors disabled:opacity-40';
const primary = `${button} bg-accent text-accent-ink hover:bg-fg`;
const secondary = `${button} border border-line-strong text-fg hover:border-accent hover:text-accent`;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-fg">{label}</span>
      {hint && <span className="ml-2 text-sm text-muted">{hint}</span>}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

/** Markdown for a figure. Linking the picture is how a post records where it came from. */
function mediaMarkdown({ url, alt, caption, source }: typeof NO_MEDIA) {
  const line = (s: string) => s.replace(/\s+/g, ' ').trim();
  const link = (s: string) => `<${s.trim().replace(/[<>\s]/g, encodeURIComponent)}>`;
  const title = caption.trim() ? ` "${line(caption).replace(/\\/g, '').replace(/"/g, '”')}"` : '';
  const image = `![${line(alt).replace(/[[\]\\]/g, '')}](${link(url)}${title})`;
  return source.trim() ? `[${image}](${link(source)})` : image;
}

export default function Editor({ post }: { post: Post | null }) {
  const [saved, setSaved] = useState(post);
  const [draft, setDraft] = useState<PostInput>(post ?? EMPTY);
  // The link follows the title until it's edited by hand or the post has been saved
  const [autoSlug, setAutoSlug] = useState(!post);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [media, setMedia] = useState<typeof NO_MEDIA | null>(null);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean; signIn?: boolean } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const cursor = useRef(0);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change = (values: Partial<PostInput>) => {
    setDraft(d => ({ ...d, ...values }));
    setDirty(true);
    setNotice(null);
  };

  const run = async (label: string, work: () => Promise<void>) => {
    setBusy(label);
    setNotice(null);
    try {
      await work();
    } catch (e) {
      setNotice({ text: e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.', error: true });
    } finally {
      setBusy('');
    }
  };

  const save = (status: Post['status']) =>
    run(status === 'published' ? 'Publishing…' : 'Saving…', async () => {
      const response = await fetch(saved ? `/api/admin/posts/${saved.id}` : '/api/admin/posts', {
        method: saved ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, status }),
      });
      const result = await response.json();
      if (response.status === 401) {
        setNotice({ text: 'You’ve been signed out. Sign in on a new tab, then save again.', error: true, signIn: true });
        return;
      }
      if (!response.ok) throw new Error(result.error);
      if (!saved) window.history.replaceState(null, '', `/admin/${result.post.id}`);
      setSaved(result.post);
      setDraft(result.post);
      setAutoSlug(false);
      setDirty(false);
      setNotice({ text: status === 'published' ? 'Published. It’s live now.' : 'Saved as a draft. Only you can see it.' });
    });

  const remove = () =>
    run('Deleting…', async () => {
      const response = await fetch(`/api/admin/posts/${saved!.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error((await response.json()).error);
      setDirty(false);
      window.location.assign('/admin');
    });

  const uploadCover = (file?: File) => file && run('Uploading…', async () => change({ cover_url: await upload(file) }));

  const openMedia = () => {
    cursor.current = bodyRef.current?.selectionStart ?? draft.body.length;
    setMedia(m => m ?? NO_MEDIA);
  };

  const uploadMedia = (file?: File) => {
    if (!file) return;
    openMedia();
    run('Uploading…', async () => {
      const url = await upload(file);
      setMedia(m => ({ ...(m ?? NO_MEDIA), url }));
    });
  };

  const insertMedia = () => {
    if (!media) return;
    const before = draft.body.slice(0, cursor.current).trimEnd();
    const after = draft.body.slice(cursor.current).trimStart();
    change({ body: [before, mediaMarkdown(media), after].filter(Boolean).join('\n\n') });
    setMedia(null);
  };

  const published = saved?.status === 'published';

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          onNavigate={e => {
            if (dirty && !window.confirm('Leave without saving your changes?')) e.preventDefault();
          }}
          className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" /> Your posts
        </Link>
        <button type="button" onClick={() => setPreview(p => !p)} className={secondary}>
          {preview ? 'Back to writing' : 'Preview'}
        </button>
      </div>

      {preview ? (
        <div className="mx-auto mt-8 max-w-[42.5rem]">
          <Article post={{ ...draft, published_at: saved?.published_at ?? null }} />
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <Field label="Title">
            <input
              value={draft.title}
              maxLength={150}
              onChange={e => change({ title: e.target.value, ...(autoSlug && { slug: slugify(e.target.value) }) })}
              className={`${field} text-xl font-semibold`}
            />
          </Field>
          <Field label="Link" hint={published ? 'Changing this breaks links people already shared' : `/blogs/${draft.slug || '…'}`}>
            <input
              value={draft.slug}
              maxLength={80}
              onChange={e => {
                setAutoSlug(false);
                change({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') });
              }}
              className={field}
            />
          </Field>
          <Field label="Summary" hint="Shown in the list and when shared">
            <textarea value={draft.summary} maxLength={300} rows={2} onChange={e => change({ summary: e.target.value })} className={field} />
          </Field>

          <div>
            <p className="text-sm font-semibold text-fg">
              Cover <span className="ml-1 font-normal text-muted">Also the image shown when shared. 1200 × 630 works best.</span>
            </p>
            {draft.cover_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={draft.cover_url} alt="" className="mt-2 aspect-[1200/630] w-full max-w-md rounded-md border border-line object-cover" />
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`${secondary} cursor-pointer focus-within:border-accent`}>
                {draft.cover_url ? 'Replace' : 'Choose picture'}
                <input
                  type="file"
                  accept={IMAGE_TYPES}
                  disabled={!!busy}
                  className="sr-only"
                  onChange={e => {
                    uploadCover(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              {draft.cover_url && (
                <button type="button" onClick={() => change({ cover_url: null, cover_alt: '' })} className={`${button} text-muted hover:text-fg`}>
                  Remove
                </button>
              )}
            </div>
            {draft.cover_url && (
              <div className="mt-3">
                <Field label="Describe the cover" hint="For people who can’t see it">
                  <input value={draft.cover_alt} maxLength={300} onChange={e => change({ cover_alt: e.target.value })} className={field} />
                </Field>
              </div>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="body" className="text-sm font-semibold text-fg">
                Post <span className="ml-1 font-normal text-muted">Markdown. Paste or drop files straight in.</span>
              </label>
              <button type="button" onClick={openMedia} className={secondary}>
                Add picture, GIF or video
              </button>
            </div>
            {media && (
              <fieldset className="card mb-3 space-y-4 p-4">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <Field label="File or YouTube link">
                      <input
                        type="url"
                        value={media.url}
                        placeholder="https://"
                        onChange={e => setMedia({ ...media, url: e.target.value })}
                        className={field}
                      />
                    </Field>
                  </div>
                  <label className={`${secondary} cursor-pointer focus-within:border-accent`}>
                    {busy === 'Uploading…' ? busy : 'Upload a file'}
                    <input
                      type="file"
                      accept={ALL_TYPES.join(',')}
                      disabled={!!busy}
                      className="sr-only"
                      onChange={e => {
                        uploadMedia(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <Field label="Description" hint="For people who can’t see it">
                  <input value={media.alt} onChange={e => setMedia({ ...media, alt: e.target.value })} className={field} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Caption" hint="Optional">
                    <input value={media.caption} onChange={e => setMedia({ ...media, caption: e.target.value })} className={field} />
                  </Field>
                  <Field label="Source link" hint="Optional">
                    <input
                      type="url"
                      value={media.source}
                      placeholder="https://"
                      onChange={e => setMedia({ ...media, source: e.target.value })}
                      className={field}
                    />
                  </Field>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={insertMedia} disabled={!/^https:\/\/\S+$/.test(media.url.trim()) || !!busy} className={primary}>
                    Insert
                  </button>
                  <button type="button" onClick={() => setMedia(null)} className={`${button} text-muted hover:text-fg`}>
                    Cancel
                  </button>
                </div>
              </fieldset>
            )}
            <textarea
              id="body"
              ref={bodyRef}
              value={draft.body}
              rows={22}
              onChange={e => change({ body: e.target.value })}
              onPaste={e => {
                if (!e.clipboardData.files.length) return;
                e.preventDefault();
                uploadMedia(e.clipboardData.files[0]);
              }}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                if (!e.dataTransfer.files.length) return;
                e.preventDefault();
                uploadMedia(e.dataTransfer.files[0]);
              }}
              placeholder={'Start writing.\n\n## A section heading\n\nText with a [link](https://example.com).\n\n## References\n\n- [Where I read this](https://example.com)'}
              className={`${field} leading-relaxed`}
            />
          </div>
        </div>
      )}

      <div className="sticky bottom-0 mt-6 border-t border-line bg-bg py-3">
        {(notice || busy) && (
          <p role="status" className={`mb-2 text-sm ${notice?.error ? 'text-red-300' : 'text-accent'}`}>
            {busy || notice?.text}{' '}
            {!busy && notice?.signIn && (
              <a href="/api/auth/login" target="_blank" className="underline">
                Sign in
              </a>
            )}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={!!busy} onClick={() => save('published')} className={primary}>
            {published ? 'Update' : 'Publish'}
          </button>
          <button type="button" disabled={!!busy} onClick={() => save('draft')} className={secondary}>
            {published ? 'Unpublish' : 'Save draft'}
          </button>
          {published && (
            <a href={`/blogs/${saved.slug}`} target="_blank" className={`${button} text-muted hover:text-fg`}>
              View
            </a>
          )}
          {saved && (
            <div className="ml-auto flex items-center gap-2">
              {confirming ? (
                <>
                  <button type="button" disabled={!!busy} onClick={remove} className={`${button} text-red-300 hover:text-red-200`}>
                    Delete for good
                  </button>
                  <button type="button" onClick={() => setConfirming(false)} className={`${button} text-muted hover:text-fg`}>
                    Keep
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirming(true)} className={`${button} text-muted hover:text-red-300`}>
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
