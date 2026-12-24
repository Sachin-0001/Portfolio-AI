'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowUpRight, Download, Send, SocialIcon } from '@/components/Icons';
import type { Achievement, Experience, Project, SkillGroup, Social } from '@/lib/portfolio';

type Card =
  | { type: 'projects'; data: Project[] }
  | { type: 'skills'; data: string[]; groups?: SkillGroup[] }
  | { type: 'achievements'; data: Achievement[] }
  | { type: 'experience'; data: Experience[] }
  | { type: 'socials'; data: Social[] }
  | { type: 'resume'; data: { filename: string; url: string } };

interface Source {
  id: string;
  type: string;
  title: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  cards?: Card[];
  sources?: Source[];
  isError?: boolean;
}

// Prior turns sent with each question so follow-ups ("how was it tested?") keep their subject
const HISTORY_TURNS = 4;

const GREETING = 'What do you want to know about me?';

const SUGGESTIONS = [
  { label: 'Show me your projects', hint: 'All work, as cards' },
  { label: 'What did you build at Capmob?', hint: 'Lending AI on AWS Bedrock' },
  { label: 'How does Harness work?', hint: 'Agent runtime from scratch' },
  { label: 'What are your skills?', hint: 'Grouped by area' },
];

// While the backend loads its models it answers 503; retry for up to this long.
const WARMUP_MAX_MS = 120_000;
const WARMUP_RETRY_MS = 3_000;
// Only show the cold-start overlay if the backend is actually slow to answer.
const WAKE_THRESHOLD_MS = 2500;
// Characters revealed per animation tick for assistant replies.
const TYPE_CHUNK = 3;
const TYPE_TICK_MS = 12;

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [revealed, setRevealed] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [typed, setTyped] = useState(0);
  const [isWaking, setIsWaking] = useState(false);
  const [wakeSeconds, setWakeSeconds] = useState(0);
  const hasAnswered = useRef(false);
  const messagesRef = useRef<Message[]>([]);
  const autoAsked = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Greeting typewriter; reduced motion gets the whole line at once
  useEffect(() => {
    if (typed >= GREETING.length) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setTyped(reduced ? GREETING.length : typed + 1), reduced ? 0 : 38);
    return () => clearTimeout(t);
  }, [typed]);

  // Reveal the latest assistant message a few characters at a time
  const last = messages[messages.length - 1];
  useEffect(() => {
    if (revealed === null || !last || last.role !== 'assistant') return;
    if (revealed >= last.content.length) {
      setRevealed(null);
      return;
    }
    const t = setTimeout(() => setRevealed(r => (r === null ? null : r + TYPE_CHUNK)), TYPE_TICK_MS);
    return () => clearTimeout(t);
  }, [revealed, last]);

  // Cold-start overlay: elapsed timer
  useEffect(() => {
    if (!isWaking) return;
    setWakeSeconds(0);
    const tick = setInterval(() => setWakeSeconds(s => s + 1), 1000);
    return () => clearInterval(tick);
  }, [isWaking]);

  // Keep the newest content in view
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: revealed === null ? 'smooth' : 'auto' });
  }, [messages, revealed, isLoading]);

  // Auto-grow the textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || isLoading) return;

      if (text.toLowerCase() === '/about') {
        window.open('/about', '_blank');
        setInput('');
        return;
      }

      const history = messagesRef.current
        .filter(m => !m.isError)
        .slice(-HISTORY_TURNS)
        .map(m => ({ role: m.role, content: m.content }));

      setInput('');
      setMessages(prev => [...prev, { role: 'user', content: text }]);
      setIsLoading(true);

      const wakeTimer = hasAnswered.current ? null : setTimeout(() => setIsWaking(true), WAKE_THRESHOLD_MS);

      try {
        // 503 = backend still warming up after a cold start: keep the wake overlay up and retry
        const deadline = Date.now() + WARMUP_MAX_MS;
        let response: Response;
        for (;;) {
          response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, history }),
          });
          if (response.status !== 503 || Date.now() > deadline) break;
          setIsWaking(true);
          await new Promise(r => setTimeout(r, WARMUP_RETRY_MS));
        }
        if (!response.ok) throw new Error(`API error: ${response.status}`);
        const data = await response.json();
        hasAnswered.current = true;
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: data.response, cards: data.cards ?? [], sources: data.sources ?? [] },
        ]);
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setRevealed(reduced ? null : 0);
      } catch (error) {
        console.error('Error calling API:', error);
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: 'Sorry, I couldn’t reach the assistant just now. Please try again in a moment.',
            isError: true,
          },
        ]);
      } finally {
        if (wakeTimer) clearTimeout(wakeTimer);
        setIsWaking(false);
        setIsLoading(false);
        inputRef.current?.focus();
      }
    },
    [isLoading]
  );

  // Questions handed over from the landing page: /chatbot?q=...
  useEffect(() => {
    if (autoAsked.current) return;
    autoAsked.current = true;
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
      window.history.replaceState(null, '', '/chatbot');
      send(q);
    }
  }, [send]);

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-dvh flex-col bg-bg">
      {/* Cold-start overlay */}
      {isWaking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/90 px-5">
          <div role="status" className="card animate-fade-up w-full max-w-md p-6 sm:p-8">
            <h2 className="text-2xl text-fg">Waking up the inference server…</h2>
            <p className="mt-1 text-sm text-muted">
              Usually under 60s. <span aria-hidden>{wakeSeconds}s so far.</span>
            </p>
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear"
                style={{ width: `${Math.min(95, (wakeSeconds / 60) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-5">
          <Link
            href="/"
            aria-label="Back to portfolio"
            className="inline-flex min-h-11 items-center gap-2 text-base text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Portfolio</span>
          </Link>
          <h1 className="text-xl text-fg">S.A.C.H.I.N</h1>
          <Link href="/about" className="inline-flex min-h-11 items-center text-base text-muted transition-colors hover:text-accent">
            How it works
          </Link>
        </div>
      </header>

      {/* Conversation */}
      <div ref={scrollRef} className="relative flex-1 overflow-y-auto overflow-x-hidden">
        <div role="log" aria-label="Conversation" aria-busy={isLoading || revealed !== null} className="mx-auto max-w-3xl px-5 py-10">
          {isEmpty && (
            <div className="flex min-h-[62vh] flex-col justify-center">
              <h2 aria-label={GREETING} className="display max-w-xl text-4xl text-fg sm:text-6xl">
                <span aria-hidden>
                  {GREETING.slice(0, typed)}
                  {/* zero net width, so the cursor never changes where the line wraps */}
                  <span className="caret -mr-[0.5em] inline-block w-[0.5em] text-accent">▍</span>
                  {/* reserves the final height, so nothing below jumps while typing */}
                  <span className="invisible">{GREETING.slice(typed)}</span>
                </span>
              </h2>
              <p className="mt-4 max-w-lg text-lg text-muted">
                Grounded in my real experience, projects and résumé. Ask it anything you’d ask in an interview.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s.label}
                    onClick={() => send(s.label)}
                    className="card card-hover group p-4 text-left"
                  >
                    <span className="flex items-center justify-between gap-3 text-lg text-fg">
                      {s.label}
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent" />
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{s.hint}</span>
                  </button>
                ))}
              </div>
              <Link
                href="/duel"
                className="mt-5 inline-flex min-h-11 flex-wrap items-center gap-x-1.5 self-start text-base text-muted transition-colors hover:text-fg"
              >
                Or skip the questions: <span className="text-accent">challenge me to a résumé duel</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {messages.map((m, i) => {
            const isLatest = i === messages.length - 1;
            const typing = isLatest && m.role === 'assistant' && revealed !== null;
            const shown = typing ? m.content.slice(0, revealed ?? undefined) : m.content;

            if (m.role === 'user') {
              return (
                <div key={i} className="animate-fade-up mb-8 flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-md border border-line-strong bg-surface-2 px-5 py-3 leading-relaxed text-fg">
                    {m.content}
                  </p>
                </div>
              );
            }

            return (
              <div key={i} className="animate-fade-up mb-10">
                <div className={m.isError ? 'card border-red-400/30 p-4' : undefined}>
                  <div className="prose answer">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{shown}</ReactMarkdown>
                  </div>
                  {typing && <span className="caret inline-block h-4 w-2 bg-accent/80" />}
                  {!typing && m.cards?.map(card => <CardView key={card.type} data={card} />)}
                  {!typing && !!m.sources?.length && (
                    <div className="mt-5 flex flex-wrap items-center gap-1.5">
                      <span className="label text-muted">Sources</span>
                      {m.sources.map(s => (
                        <span key={s.id} className="chip" title={s.id}>
                          {s.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <p className="mb-10 animate-pulse text-base text-muted">Looking through the portfolio…</p>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-line bg-bg">
        <div className="mx-auto max-w-3xl px-5 pb-5 pt-4">
          <form
            onSubmit={e => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2 rounded-md border border-line-strong bg-surface p-2 pl-4 transition-colors focus-within:border-accent/60"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask about projects, experience, skills…"
              aria-label="Message"
              rows={1}
              disabled={isLoading}
              className="max-h-[200px] min-h-[44px] flex-1 resize-none bg-transparent py-2 text-base text-fg placeholder:text-muted focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!input.trim() || isLoading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-accent text-accent-ink transition-colors hover:bg-fg disabled:opacity-30"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="mt-3 text-sm text-muted">
            Answers come from my portfolio data. Type <span className="text-fg">/about</span> for the architecture
          </p>
        </div>
      </div>
    </div>
  );
}

function CardView({ data }: { data: Card }) {
  switch (data.type) {
    case 'projects':
      return (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {data.data.map(p => (
            <a
              key={p.id}
              href={p.link ?? p.github ?? '#'}
              target="_blank"
              rel="noopener noreferrer"
              className={`card card-hover group block p-5 ${p.featured ? 'sm:col-span-2' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl text-fg">{p.name}</h3>
                  {p.tagline && <p className="mt-0.5 text-accent">{p.tagline}</p>}
                </div>
                {(p.link || p.github) && (
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent" />
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{p.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tags.map(t => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>
      );

    case 'skills':
      if (data.groups?.length) {
        return (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {data.groups.map(g => (
              <div key={g.category} className="card p-5">
                <h3 className="label text-accent">{g.category}</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {g.items.map(s => (
                    <span key={s} className="chip text-fg/80">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="mt-5 flex flex-wrap gap-2">
          {data.data.map(s => (
            <span key={s} className="chip text-fg/80">
              {s}
            </span>
          ))}
        </div>
      );

    case 'experience':
      return (
        <div className="mt-5 space-y-3">
          {data.data.map(e => (
            <div key={e.company} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl text-fg">{e.role}</h3>
                  <p className="text-sm text-muted">
                    {e.company}
                    {e.mode && <>, {e.mode.toLowerCase()}</>}
                  </p>
                </div>
                <span className="text-xs text-muted">
                  {e.start_date} – {e.end_date ?? 'Present'}
                </span>
              </div>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base text-fg/75 marker:text-accent">
                {(e.highlights ?? [e.description]).map(h => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

    case 'achievements':
      return (
        <ul className="card mt-5 divide-y divide-line">
          {data.data.map(a => (
            <li key={a.title} className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl text-fg">{a.title}</h3>
                <span className="text-xs text-muted">{a.date}</span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted">{a.description}</p>
            </li>
          ))}
        </ul>
      );

    case 'socials':
      return (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {data.data.map(s => (
            <a
              key={s.platform}
              href={s.link}
              target={s.link.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="card card-hover group flex items-center gap-3 p-4"
            >
              <SocialIcon platform={s.platform} className="h-4 w-4 text-muted group-hover:text-fg" />
              <span className="flex-1 text-sm text-fg">{s.platform}</span>
              <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-accent" />
            </a>
          ))}
        </div>
      );

    case 'resume':
      return (
        <div className="card mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h3 className="text-xl text-fg">Résumé</h3>
            <p className="text-xs text-muted">PDF, {data.data.filename}</p>
          </div>
          <div className="flex gap-2">
            <a
              href={data.data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded border border-line-strong px-4 text-sm text-fg transition-colors hover:bg-white/5"
            >
              View
            </a>
            <a
              href={data.data.url}
              download={data.data.filename}
              className="inline-flex min-h-11 items-center gap-2 rounded bg-accent px-4 text-sm text-accent-ink transition-colors hover:bg-fg"
            >
              <Download className="h-4 w-4" /> Download
            </a>
          </div>
        </div>
      );
  }
}
