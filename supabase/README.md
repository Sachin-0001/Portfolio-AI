# Blog setup

Posts live in the `posts` table and files in the public `blog` bucket. Only the GitHub account whose id is set in
`frontend/lib/session.ts` can sign in at `/admin` to write, edit or delete.

1. **Supabase**: open the SQL editor, paste `blog.sql` and run it.
2. **GitHub**: Settings → Developer settings → OAuth Apps → New OAuth App. Set the callback URL to
   `https://<your site>/api/auth/callback`. For local use, make a second app with
   `http://localhost:3000/api/auth/callback`.
3. **Environment variables** for the frontend (Vercel, and `frontend/.env.local` for local use):

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL, `https://<project>.supabase.co`, with nothing after `.co` |
| `SUPABASE_SECRET_KEY` | A secret key (`sb_secret_…`), or the older `service_role` key. Never the public one |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | From the OAuth app |
| `SESSION_SECRET` | 32 or more random characters: `openssl rand -hex 32`. Changing it signs you out everywhere |

Redeploy after setting them. Never prefix these names with `NEXT_PUBLIC_`, which would publish them.
