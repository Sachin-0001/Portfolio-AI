import Link from 'next/link';
import { GitHub } from '@/components/Icons';
import { formatDate, type Post } from '@/lib/blog';
import { allPosts, blogConfigured } from '@/lib/blog-store';
import { isOwner, signInConfigured } from '@/lib/session';

const ERRORS: Record<string, string> = {
  denied: 'That GitHub account can’t manage this blog.',
  failed: 'Sign-in didn’t finish. Please try again.',
};

const button = 'inline-flex min-h-11 items-center gap-2 rounded px-4 transition-colors';

function SignIn({ error }: { error?: string }) {
  const ready = signInConfigured();
  return (
    <>
      <h1 className="display text-4xl text-fg">Blog admin</h1>
      {error && ERRORS[error] && <p role="alert" className="mt-4 text-red-300">{ERRORS[error]}</p>}
      {ready ? (
        // A plain link: Next's Link would start the sign-in early by prefetching it
        <a href="/api/auth/login" className={`${button} mt-6 bg-accent text-accent-ink hover:bg-fg`}>
          <GitHub className="h-5 w-5" /> Sign in with GitHub
        </a>
      ) : (
        <p className="mt-4 text-muted">
          Sign-in isn’t set up yet. The server needs GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and a SESSION_SECRET of at least 32 characters.
        </p>
      )}
    </>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!(await isOwner())) return <SignIn error={(await searchParams).error} />;

  let posts: Post[] = [];
  let problem = blogConfigured() ? '' : 'Storage isn’t set up yet. The server needs SUPABASE_URL and SUPABASE_SECRET_KEY.';
  if (!problem) {
    try {
      posts = await allPosts();
    } catch (error) {
      problem = `Couldn’t load your posts: ${error instanceof Error ? error.message : 'unknown error'}`;
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-4xl text-fg">Your posts</h1>
        <div className="flex items-center gap-2">
          <form action="/api/auth/logout" method="post">
            <button className={`${button} text-muted hover:text-fg`}>Sign out</button>
          </form>
          {!problem && (
            <Link href="/admin/new" className={`${button} bg-accent text-accent-ink hover:bg-fg`}>
              New post
            </Link>
          )}
        </div>
      </div>
      {problem && <p role="alert" className="mt-6 text-red-300">{problem}</p>}
      {!problem && posts.length === 0 && <p className="mt-8 text-muted">Nothing here yet. Start with a new post.</p>}
      <ul className="mt-8 divide-y divide-line border-y border-line empty:hidden">
        {posts.map(p => (
          <li key={p.id}>
            <Link href={`/admin/${p.id}`} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
              <span className="text-lg font-semibold text-fg [overflow-wrap:anywhere] group-hover:text-accent">{p.title}</span>
              <span className="text-sm text-muted">
                {p.status === 'published' ? <span className="text-accent">Published</span> : 'Draft'}, edited {formatDate(p.updated_at)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
