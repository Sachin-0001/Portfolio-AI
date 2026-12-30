import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Blog admin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6 sm:py-12">{children}</main>;
}
