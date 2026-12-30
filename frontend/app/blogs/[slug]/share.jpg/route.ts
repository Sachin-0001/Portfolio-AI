import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { SHARE_MAX_PX } from '@/lib/blog';
import { publishedPost } from '@/lib/blog-store';

const MAX_BYTES = 500_000;

/** The cover as a small JPEG for link previews: WhatsApp skips images over about 600 KB, and some apps can't read WebP or AVIF. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const cover = (await publishedPost((await params).slug))?.cover_url;
  if (!cover) return new NextResponse(null, { status: 404 });

  try {
    const file = await fetch(cover, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
    if (!file.ok) throw new Error(`cover returned ${file.status}`);
    const image = sharp(await file.arrayBuffer())
      .rotate() // as the camera held it
      .resize(SHARE_MAX_PX, SHARE_MAX_PX, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#08090b' });
    let jpeg = await image.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    if (jpeg.length > MAX_BYTES) jpeg = await image.jpeg({ quality: 55, mozjpeg: true }).toBuffer();
    return new NextResponse(new Uint8Array(jpeg), {
      headers: {
        'Content-Type': 'image/jpeg',
        // The address changes with the cover (see shareImage), so a copy can be kept for good
        'Cache-Control': 'public, max-age=86400, s-maxage=31536000',
      },
    });
  } catch (error) {
    console.error('Share image failed:', error instanceof Error ? error.message : error);
    return NextResponse.redirect(cover, { status: 307, headers: { 'Cache-Control': 'no-store' } });
  }
}
