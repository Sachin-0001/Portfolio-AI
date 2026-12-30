import Image from 'next/image';
import { AVATAR_URL, portfolio } from '@/lib/portfolio';

const BIO =
  'I design LLM agents, RAG pipelines and ML-driven decision systems end to end, from the model loop to the infrastructure that keeps them running.';
const LINKS = ['GitHub', 'LinkedIn', 'X (Twitter)'];

export default function AuthorBio() {
  const { profile, socials } = portfolio;
  return (
    <aside aria-label="About the author" className="mt-14 border-t border-line pt-7">
      <p className="label text-muted">About the author</p>
      <div className="mt-4 flex items-start gap-4">
        <Image src={AVATAR_URL} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-full" />
        <div className="min-w-0">
          <p className="text-lg font-semibold leading-snug text-fg">{profile.name}</p>
          <p className="text-sm text-muted">{profile.status}</p>
          <p className="mt-2 text-fg/85">{BIO}</p>
          <p className="mt-1 flex flex-wrap gap-x-5">
            {socials
              .filter(s => LINKS.includes(s.platform))
              .map(s => (
                <a
                  key={s.platform}
                  href={s.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline"
                >
                  {s.platform}
                </a>
              ))}
          </p>
        </div>
      </div>
    </aside>
  );
}
