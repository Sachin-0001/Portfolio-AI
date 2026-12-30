import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { MAX_UPLOAD_MB, MEDIA_TYPES } from '@/lib/blog';
import { failed } from '@/lib/blog-api';
import { signUpload } from '@/lib/blog-store';
import { refuseUnlessOwner } from '@/lib/session';

const dimension = (n: unknown) => (Number.isInteger(n) && (n as number) > 0 && (n as number) < 100_000 ? (n as number) : 0);

/** Hands the browser a one-time upload URL, so large files skip the server's request size limit. */
export async function POST(request: NextRequest) {
  const refusal = await refuseUnlessOwner(request);
  if (refusal) return refusal;

  const { type, size, width, height } = (await request.json().catch(() => null)) ?? {};
  const extension = Object.hasOwn(MEDIA_TYPES, String(type)) ? MEDIA_TYPES[type] : undefined;
  if (!extension) return NextResponse.json({ error: 'Use a PNG, JPG, WebP, AVIF, GIF, MP4 or WebM file.' }, { status: 400 });
  if (!(size > 0 && size <= MAX_UPLOAD_MB * 1024 * 1024)) {
    return NextResponse.json({ error: `Files can be up to ${MAX_UPLOAD_MB} MB.` }, { status: 400 });
  }
  const dimensions = dimension(width) && dimension(height) ? `_${width}x${height}` : '';
  try {
    return NextResponse.json(await signUpload(`${randomUUID()}${dimensions}.${extension}`));
  } catch (error) {
    return failed(error);
  }
}
