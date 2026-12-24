import { ImageResponse } from 'next/og';
import { OG, OG_FONT_FAMILY, OG_SIZE, ogFonts, words } from '@/lib/og';

export const alt = 'Portfolio duel: upload your résumé and go head to head with Sachin Suresh, judged blind by AI.';
export const size = OG_SIZE;
export const contentType = 'image/png';

const HEADLINE = 'THINK YOU CAN OUT-BUILD ME?';
const SUB = 'Upload your résumé. AI judges us blind, round by round.';
const ROUNDS = 'Experience, Projects, Arsenal, Open source, Academics';
const SITE = 'sachin11105.vercel.app/duel';

function Corner({ label, sub, color }: { label: string; sub: string; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 180,
          height: 180,
          borderRadius: 10,
          background: color,
          color: OG.bg,
          fontSize: 92,
        }}
      >
        {label}
      </div>
      <div style={{ display: 'flex', fontSize: 28, color }}>{sub}</div>
    </div>
  );
}

export default async function Image() {
  const fonts = await ogFonts(`${HEADLINE}${SUB}${ROUNDS}${SITE}Portfolio duel Sachin Suresh YOU ME VS Challenger Champion`);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: OG.bg,
          color: OG.fg,
          fontFamily: OG_FONT_FAMILY,
          padding: '56px 72px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36 }}>
          <span style={{ color: OG.accent }}>Portfolio duel</span>
          <span>Sachin Suresh</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 560 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 22, fontSize: 88, lineHeight: 1 }}>
              {words(HEADLINE).map((w, i) => (
                <span key={i} style={{ color: w === 'OUT-BUILD' ? OG.accent : OG.fg }}>
                  {w}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', marginTop: 24, fontSize: 32, color: OG.muted }}>{SUB}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Corner label="YOU" sub="Challenger" color={OG.signal} />
            <div style={{ display: 'flex', fontSize: 64, marginBottom: 48 }}>VS</div>
            <Corner label="ME" sub="Champion" color={OG.accent} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, color: OG.muted }}>
          <span>{ROUNDS}</span>
          <span>{SITE}</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
