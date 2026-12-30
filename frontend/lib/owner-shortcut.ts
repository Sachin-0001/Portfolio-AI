// Shortcuts to the blog admin. They only save typing the address: /admin itself asks for the sign-in.

export const ADMIN_PATH = '/admin';
export const ADMIN_COMMAND = '/manage';

const CLICKS = 5;
const MAX_GAP_MS = 700;

// Kept outside the component, because the first click can change the page and remount the navbar
let count = 0;
let last = -Infinity;

/** Call on every click of the name; true on the fifth quick one in a row. */
export function isFifthClick(now: number): boolean {
  count = now - last <= MAX_GAP_MS ? count + 1 : 1;
  last = now;
  if (count < CLICKS) return false;
  count = 0;
  return true;
}
