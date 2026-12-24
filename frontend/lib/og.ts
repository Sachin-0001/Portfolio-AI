// Shared bits for the Open Graph images (app/**/opengraph-image.tsx), rendered by next/og at build time.

export const OG_SIZE = { width: 1200, height: 630 };

export const OG = {
  bg: '#08090b',
  surface: '#0e1013',
  line: 'rgba(255,255,255,0.10)',
  fg: '#ececef',
  muted: '#9b9ea8',
  faint: '#62656f',
  accent: '#c4f15f',
  signal: '#7dd3fc',
};

/** One element per word, so wrapped lines never start with a stray space. */
export const words = (text: string) => text.split(' ').filter(Boolean);

type Font = { name: string; data: ArrayBuffer; style: 'normal'; weight: 400 };

/** Fetches Oswald (only the glyphs in `text`) as TTF; next/og can't read woff2. */
export async function ogFonts(text: string): Promise<Font[] | undefined> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Oswald:wght@500&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return undefined;
    return [{ name: 'Oswald', data: await (await fetch(url)).arrayBuffer(), style: 'normal', weight: 400 }];
  } catch {
    return undefined; // offline build: fall back to the default font rather than failing
  }
}

export const OG_FONT_FAMILY = 'Oswald';
