'use client';

import { useEffect, useState } from 'react';

type Kind = 'cmd' | 'guard' | 'think' | 'call' | 'result' | 'memory' | 'done';

const TRACE: { kind: Kind; label: string; detail: string; meta?: string }[] = [
  { kind: 'cmd', label: '$ harness run', detail: '"is it a good weekend for Coorg?"' },
  { kind: 'guard', label: 'safeguard.input', detail: 'pass', meta: '41ms' },
  { kind: 'memory', label: 'memory.recall', detail: '3 episodes, faiss@384d', meta: '8ms' },
  { kind: 'think', label: 'reason', detail: 'step 1/10 → need forecast + travel time' },
  { kind: 'call', label: 'tool.weather', detail: '{ city: "Madikeri" }' },
  { kind: 'result', label: 'result', detail: '22°C, light rain', meta: '190ms' },
  { kind: 'call', label: 'tool.web_search', detail: '"Bangalore to Coorg road status"' },
  { kind: 'result', label: 'result', detail: '5 results', meta: '412ms' },
  { kind: 'guard', label: 'safeguard.output', detail: 'pass', meta: '37ms' },
  { kind: 'done', label: 'answer', detail: '2 tool calls, 4 steps', meta: '1.9s' },
];

const KIND_STYLE: Record<Kind, string> = {
  cmd: 'text-fg',
  guard: 'text-signal',
  think: 'text-muted',
  call: 'text-accent',
  result: 'text-muted',
  memory: 'text-signal',
  done: 'text-accent',
};

/** A sample agent-loop trace that plays through once: a nod to the Harness runtime. */
export default function AgentTrace() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= TRACE.length) return;
    // Reduced motion: show the whole trace at once.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setCount(c => (reduced ? TRACE.length : c + 1)), reduced ? 0 : 420);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <div className="card min-w-0 overflow-hidden">
      <p className="border-b border-line px-5 py-3 text-sm text-muted">
        <span className="text-fg">Harness</span>, sample agent trace
      </p>
      <ol className="min-h-[21.5rem] space-y-1.5 px-5 py-4 text-sm">
        {TRACE.slice(0, count).map((line, i) => (
          <li key={i} className="animate-fade-up flex gap-3">
            <span className="min-w-0 flex-1 truncate">
              <span className={KIND_STYLE[line.kind]}>{line.label}</span>
              {line.detail && <span className="text-muted"> {line.detail}</span>}
            </span>
            {line.meta && <span className="shrink-0 text-muted">{line.meta}</span>}
          </li>
        ))}
        {count < TRACE.length && (
          <li aria-hidden>
            <span className="caret inline-block h-4 w-2 bg-accent/80" />
          </li>
        )}
      </ol>
    </div>
  );
}
