import type { FighterCard as Fighter, Side } from '@/lib/duel';
import { SIDE_COLOR } from '@/lib/duel';
import { GitHub } from '@/components/Icons';

export function Avatar({ name, url, side, size = 72 }: { name: string; url?: string | null; side: Side; size?: number }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-md border-2 bg-surface-2"
      style={{ width: size, height: size, borderColor: SIDE_COLOR[side] }}
    >
      {url ? (
        // GitHub avatars are remote and tiny; next/image would add config for no gain. crossOrigin lets the PNG export read them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center"
          style={{ color: SIDE_COLOR[side], fontSize: size * 0.34 }}
        >
          {initials}
        </span>
      )}
    </div>
  );
}

function years(months: number) {
  if (months <= 0) return '0';
  return months < 12 ? `${months} mo` : `${(months / 12).toFixed(1)} yr`;
}

export default function FighterCard({
  fighter,
  side,
  corner,
  className = '',
}: {
  fighter: Fighter;
  side: Side;
  corner: string;
  className?: string;
}) {
  const color = SIDE_COLOR[side];
  const stats = [
    { label: 'Experience', value: years(fighter.stats.experience_months) },
    { label: 'Projects', value: fighter.stats.projects },
    { label: 'Skills', value: fighter.stats.skills },
    { label: 'Stars', value: fighter.github ? fighter.github.stars : '–' },
  ];

  return (
    <div className={`card p-5 sm:p-6 ${className}`}>
      <p className="label" style={{ color }}>
        {corner}
      </p>
      <div className="mt-4 flex items-center gap-4">
        <Avatar name={fighter.name} url={fighter.github?.avatar_url} side={side} />
        <div className="min-w-0 flex-1">
          {/* Two lines rather than truncate: at 320px a full name only gets ~150px next to the avatar */}
          <h3 className="line-clamp-2 text-2xl leading-tight text-fg [overflow-wrap:anywhere] sm:text-3xl">{fighter.name}</h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-muted [overflow-wrap:anywhere]">{fighter.headline}</p>
          {fighter.github ? (
            <a
              href={fighter.github.profile_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex max-w-full items-center gap-1.5 text-sm text-muted hover:text-fg"
            >
              <GitHub className="h-3 w-3 shrink-0" />
              <span className="truncate">@{fighter.github.username}</span>
            </a>
          ) : (
            <p className="mt-1.5 text-sm text-muted">no GitHub found</p>
          )}
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map(s => (
          <div key={s.label} className="flex flex-col-reverse border-t border-line pt-2">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="text-2xl text-fg">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
