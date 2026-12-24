import { ImageResponse } from 'next/og';
import { OG, OG_FONT_FAMILY, OG_SIZE, ogFonts, words } from '@/lib/og';
import { portfolio } from '@/lib/portfolio';

export const alt = 'Sachin Suresh, AI / ML Engineer: I build agentic AI systems that ship to production.';
export const size = OG_SIZE;
export const contentType = 'image/png';

const HEADLINE = 'I BUILD AGENTIC AI SYSTEMS THAT SHIP TO PRODUCTION.';
const TAGS = 'LLM agents, RAG, ML systems, MLOps';
const SITE = 'sachin11105.vercel.app';

export default async function Image() {
  const { profile } = portfolio;
  const fonts = await ogFonts(`${HEADLINE}${TAGS}${SITE}${profile.name}${profile.title}${profile.status}`);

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
          borderBottom: `16px solid ${OG.accent}`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36 }}>
          <span>{profile.name}</span>
          <span style={{ color: OG.accent }}>{profile.title}</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 26, fontSize: 112, lineHeight: 1 }}>
          {words(HEADLINE).map((w, i) => (
            <span key={i} style={{ color: w === 'AGENTIC' ? OG.accent : OG.fg }}>
              {w}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', fontSize: 30, color: OG.muted }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ color: OG.fg }}>{profile.status}</span>
            <span>{TAGS}</span>
          </div>
          <span>{SITE}</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
