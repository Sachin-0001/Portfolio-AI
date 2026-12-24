import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'How S.A.C.H.I.N works | Sachin Suresh',
  description: 'Architecture of the retrieval-augmented assistant behind this portfolio.',
  openGraph: { title: 'How S.A.C.H.I.N works | Sachin Suresh', description: 'Architecture of the retrieval-augmented assistant behind this portfolio.', url: '/about' },
  twitter: { card: 'summary_large_image', title: 'How S.A.C.H.I.N works | Sachin Suresh', description: 'Architecture of the retrieval-augmented assistant behind this portfolio.' },
};

const PIPELINE = [
  {
    step: 'Ingest',
    detail: 'portfolio_data.json is split into one self-contained document per project, role, achievement, skill set and profile.',
    tech: 'Python',
  },
  {
    step: 'Index',
    detail: 'Each document is indexed twice: BM25 for exact terms and names, and dense bge-small embeddings for meaning.',
    tech: 'rank-bm25, fastembed (ONNX)',
  },
  {
    step: 'Retrieve',
    detail: 'Both rankings are fused with Reciprocal Rank Fusion. Follow-ups are expanded with the previous question so “it” resolves.',
    tech: 'Hybrid RRF, top 6',
  },
  {
    step: 'Generate',
    detail: 'The LLM answers from that context plus recent chat history, and returns strict JSON: answer, cards and sources.',
    tech: 'Groq, GPT-OSS 120B',
  },
  {
    step: 'Render',
    detail: 'The answer renders as Markdown; requested cards are resolved server-side from the real data, never from the LLM.',
    tech: 'Next.js, React',
  },
];

const STACK = [
  { group: 'Frontend', items: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4'] },
  { group: 'Backend', items: ['FastAPI', 'Python 3.11', 'Uvicorn', 'Pydantic'] },
  { group: 'AI / Retrieval', items: ['Groq API', 'GPT-OSS 120B', 'BM25', 'bge-small-en-v1.5', 'RRF', 'Structured outputs'] },
];

const PROPERTIES = [
  {
    title: 'Grounded, with sources',
    body: 'The model may only state facts found in retrieved context, and every answer lists the documents it relied on.',
  },
  {
    title: 'No keyword routing',
    body: 'The model itself decides when cards help (and which ones, e.g. only the RAG projects) via a schema-enforced reply.',
  },
  {
    title: 'Measured, not guessed',
    body: 'A labelled eval set compares retrievers: hybrid RRF puts the right document in the top 6 for 45/46 questions, vs 34/46 for the old TF-IDF.',
  },
  {
    title: 'Cheap to run',
    body: 'No GPU, no vector database: a 33M-parameter ONNX embedder and an in-memory index over a single JSON file.',
  },
];

export default function About() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="text-xl text-fg">
            Sachin Suresh
          </Link>
          <Link href="/chatbot" className="inline-flex min-h-11 items-center gap-2 text-muted transition-colors hover:text-accent">
            Open the chat <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-24 sm:px-8">
        <section className="pb-10 pt-14 md:pt-20">
          <p className="text-lg text-accent">How S.A.C.H.I.N works</p>
          <h1 className="display mt-3 max-w-3xl text-5xl text-fg sm:text-6xl md:text-7xl">
            A portfolio you can <span className="text-accent">interview</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            The assistant behind this portfolio is a small retrieval-augmented generation system: it turns static portfolio
            data into grounded, conversational answers.
          </p>
        </section>

        <section className="py-10">
          <h2 className="text-3xl text-fg">Request pipeline</h2>
          <ol className="mt-5 border-b border-line">
            {PIPELINE.map((p, i) => (
              <li key={p.step} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-line py-5 md:grid-cols-[2.5rem_9rem_1fr]">
                <span className="text-2xl text-accent">{i + 1}</span>
                <h3 className="text-2xl text-fg">{p.step}</h3>
                <div className="max-md:col-start-2 max-md:mt-1">
                  <p className="text-fg/80">{p.detail}</p>
                  <p className="mt-1.5 text-sm text-muted">{p.tech}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-muted">
            browser → Next.js route <span className="text-fg">/api/chat</span> → FastAPI <span className="text-fg">/api/chat</span>{' '}
            → retriever → LLM → Markdown + structured cards
          </p>
        </section>

        <section className="py-10">
          <h2 className="text-3xl text-fg">Design choices</h2>
          <div className="mt-5 grid gap-x-12 gap-y-8 border-t border-line pt-6 sm:grid-cols-2">
            {PROPERTIES.map(p => (
              <div key={p.title}>
                <h3 className="text-xl text-accent">{p.title}</h3>
                <p className="mt-1.5 text-fg/80">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="py-10">
          <h2 className="text-3xl text-fg">Stack</h2>
          <dl className="mt-5 border-b border-line">
            {STACK.map(s => (
              <div key={s.group} className="grid gap-x-4 gap-y-1 border-t border-line py-4 md:grid-cols-[12.5rem_1fr]">
                <dt className="text-xl text-accent">{s.group}</dt>
                <dd className="text-lg text-fg">{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Link
          href="/chatbot"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded bg-accent px-5 text-base text-accent-ink transition-colors hover:bg-fg"
        >
          Try it <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
    </div>
  );
}
