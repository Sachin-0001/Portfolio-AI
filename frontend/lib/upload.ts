// Browser only: sends a file from the editor to storage.
import { MAX_UPLOAD_MB, MEDIA_TYPES } from '@/lib/blog';

/** Pixel size of a picture or video, or zeros if the browser can't read it. */
function measure(file: File): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  return new Promise<{ width: number; height: number }>(resolve => {
    const unknown = () => resolve({ width: 0, height: 0 });
    if (file.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.onloadedmetadata = () => resolve({ width: video.videoWidth, height: video.videoHeight });
      video.onerror = unknown;
      video.src = url;
    } else {
      const image = new Image();
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = unknown;
      image.src = url;
    }
  }).finally(() => URL.revokeObjectURL(url));
}

/** Uploads a file and returns its public address. Throws with a message fit to show. */
export async function upload(file: File): Promise<string> {
  if (!Object.hasOwn(MEDIA_TYPES, file.type)) throw new Error('Use a PNG, JPG, WebP, AVIF, GIF, MP4 or WebM file.');
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`Files can be up to ${MAX_UPLOAD_MB} MB.`);

  const response = await fetch('/api/admin/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: file.type, size: file.size, ...(await measure(file)) }),
  });
  const signed = await response.json();
  if (!response.ok) throw new Error(signed.error);

  // The same request supabase-js makes for a signed upload
  const form = new FormData();
  form.append('cacheControl', '31536000');
  form.append('', file);
  const sent = await fetch(signed.uploadUrl, { method: 'PUT', body: form });
  if (!sent.ok) throw new Error('The upload didn’t finish. Please try again.');
  return signed.publicUrl;
}
