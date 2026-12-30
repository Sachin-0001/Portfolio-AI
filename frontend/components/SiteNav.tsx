'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [
  { href: '/duel', label: 'Duel me' },
  { href: '/blogs', label: 'Blogs' },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        scrolled ? 'border-line bg-bg' : 'border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link href="/" className="font-display whitespace-nowrap text-lg font-medium text-fg sm:text-xl">
          Sachin Suresh
        </Link>
        <div className="flex items-center gap-3 whitespace-nowrap text-sm sm:gap-7 sm:text-base">
          {LINKS.map(l => {
            const current = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={current ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center transition-colors hover:text-accent ${current ? 'text-accent' : 'text-muted'}`}
              >
                {l.label}
              </Link>
            );
          })}
          <Link
            href="/chatbot"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded bg-accent px-4 text-base text-accent-ink transition-colors hover:bg-fg max-sm:px-3 max-sm:text-sm"
          >
            Ask my AI
          </Link>
        </div>
      </nav>
    </header>
  );
}
