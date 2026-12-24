import type { Round, Side } from '@/lib/duel';
import { SIDE_COLOR } from '@/lib/duel';
import ScoreBar from './ScoreBar';

function SideScore({ round, side, name }: { round: Round; side: Side; name: string }) {
  const s = round[side];
  const lost = round.winner !== 'tie' && round.winner !== side;
  // Sachin's side mirrors to the right only from sm up; stacked on a phone, right-aligned quotes are hard to read
  const mirror = side === 'sachin';
  return (
    <div className={`min-w-0 ${mirror ? 'sm:text-right' : ''}`}>
      <div className={`flex items-baseline gap-2 ${mirror ? 'sm:flex-row-reverse' : ''}`}>
        <span className="shrink-0 text-4xl tabular-nums sm:text-5xl" style={{ color: lost ? 'var(--faint)' : SIDE_COLOR[side] }}>
          {s.score}
        </span>
        <span className="min-w-0 truncate text-base text-muted">{name}</span>
      </div>
      <div className="mt-2">
        <ScoreBar value={s.score} color={SIDE_COLOR[side]} align={mirror ? 'right-sm' : 'left'} dim={lost} />
      </div>
      {s.breakdown && (
        <p className="mt-2 text-sm text-muted">
          Grades {s.breakdown.grades ?? 'not listed'}, achievements {s.breakdown.achievements}
        </p>
      )}
      {s.evidence.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {s.evidence.map(e => (
            <li key={e} className="text-sm leading-snug text-muted [overflow-wrap:anywhere]">
              “
              {e}
              ”
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function RoundCard({ round, index, names }: { round: Round; index: number; names: Record<Side, string> }) {
  const badge =
    round.winner === 'tie'
      ? { text: 'Even round', color: 'var(--muted)' }
      : { text: `${names[round.winner]} takes it`, color: SIDE_COLOR[round.winner] };

  return (
    <article className="card animate-fade-up relative overflow-hidden p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <p className="label text-muted">Round {index + 1}</p>
          <h3 className="text-2xl text-fg sm:text-3xl">{round.title}</h3>
          <p className="text-base text-muted">{round.subtitle}</p>
        </div>
        <span
          className="animate-slam max-w-full rounded border px-3 py-1 text-base [overflow-wrap:anywhere]"
          style={{ color: badge.color, borderColor: badge.color, animationDelay: '700ms' }}
        >
          {badge.text}
        </span>
      </div>

      <div className="mt-5 grid gap-5 sm:mt-6 sm:grid-cols-2 sm:gap-10">
        <SideScore round={round} side="challenger" name={names.challenger} />
        <SideScore round={round} side="sachin" name={names.sachin} />
      </div>

      <p className="mt-5 border-t border-line pt-4 text-lg leading-snug text-fg/90 [overflow-wrap:anywhere] sm:mt-6">{round.commentary}</p>
    </article>
  );
}
