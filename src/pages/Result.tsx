import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Copy, Eye, EyeOff, Heart, Timer } from 'lucide-react';
import type { ProposalResult } from '../../shared/types';
import { api, ApiError } from '@/lib/api';
import { useTheme } from '@/lib/theme';
import { celebrate } from '@/lib/fx';
import { linkUrl } from '@/lib/links';
import { useCountdown } from '@/lib/useCountdown';
import { RollingNumber } from '@/components/effects/RollingNumber';
import { Sparkles } from '@/components/effects/Sparkles';
import { Button } from '@/components/ui/button';
import Gone from './Gone';

type State = { s: 'loading' } | { s: 'ok'; r: ProposalResult } | { s: 'gone'; reason: 'expired' | 'not_found' | 'error' };

function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return `${h} hour${h === 1 ? '' : 's'} ago`;
}

function verdict(n: number, tease: boolean) {
  if (n === 0) return tease ? 'Zero hesitation. Absolutely down bad 😌' : 'Not a single No. Straight to yes 🥹';
  if (n <= 2) return tease ? 'A little hard to get. Cute.' : 'A tiny bit shy, then yes 💗';
  if (n <= 6) return tease ? 'Made you work for it 💅' : 'Made you wait a little — worth it';
  return tease ? 'Fought the No button like a champion 🏆' : 'They really made you sweat. But YES.';
}

export default function Result() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const secret = params.get('s') ?? '';
  const { setTheme } = useTheme();
  const [state, setState] = useState<State>({ s: 'loading' });
  const celebrated = useRef(false);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = () =>
      api
        .result(id, secret)
        .then((r) => {
          if (!alive) return;
          setTheme(r.theme);
          setState({ s: 'ok', r });
          if (r.answer && !celebrated.current) {
            celebrated.current = true;
            setTimeout(() => celebrate(r.theme), 400);
          }
          if (!r.answer) timer = setTimeout(load, 15000);
        })
        .catch((e) => {
          if (!alive) return;
          const code = e instanceof ApiError ? e.code : 'error';
          setState({ s: 'gone', reason: code === 'expired' ? 'expired' : code === 'not_found' ? 'not_found' : 'error' });
        });
    load();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [id, secret, setTheme]);

  if (state.s === 'gone') return <Gone reason={state.reason} />;
  if (state.s === 'loading')
    return (
      <main className="grid min-h-[70dvh] place-items-center">
        <div className="h-64 w-[min(92vw,520px)] animate-pulse rounded-[28px] bg-white/[0.07] tease:bg-black/[0.07]" />
      </main>
    );

  const r = state.r;
  return (
    <main className="mx-auto max-w-2xl px-4 pb-24 pt-8 sm:pt-14">
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.25em] text-muted">Secret results · only you can see this</p>
      {r.answer ? <Answered r={r} /> : <Waiting r={r} />}
      <Expiry at={r.expiresAt} />
    </main>
  );
}

function Answered({ r }: { r: ProposalResult }) {
  const a = r.answer!;
  const tease = r.theme === 'tease';
  const took = r.firstOpenedAt ? Math.max(0, Math.round((a.yesAt - r.firstOpenedAt) / 1000)) : null;
  return (
    <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
      <div className="surface overflow-hidden p-7 text-center sm:p-10">
        <div className="border-beam romantic:block tease:hidden" />
        <motion.div className="mx-auto mb-5 grid size-20 place-items-center rounded-full text-4xl romantic:bg-accent/15 tease:border-[2.5px] tease:border-ink tease:bg-accent-2" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>
          💘
        </motion.div>
        <h1 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl romantic:font-normal tease:font-extrabold">
          {r.to} said{' '}
          <Sparkles>
            <span className="text-gradient romantic:italic">YES</span>
          </Sparkles>
        </h1>
        <p className="mt-4 text-lg text-muted">{verdict(a.noCount, tease)}</p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <Stat label="Times they pressed No" value={<RollingNumber value={a.noCount} pad={1} />} />
        <Stat label="Time to decide" value={took === null ? '—' : took < 60 ? `${took}s` : `${Math.floor(took / 60)}m ${took % 60}s`} />
      </div>
      <p className="mt-5 text-center text-sm text-muted">Answered {ago(a.yesAt)}</p>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="surface p-5 text-center">
      <div className="font-display text-5xl tracking-tight romantic:font-normal tease:font-extrabold">{value}</div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

function Waiting({ r }: { r: ProposalResult }) {
  const opened = !!r.firstOpenedAt;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="surface p-7 text-center sm:p-10">
      <div className="mx-auto mb-6 grid size-20 place-items-center rounded-full text-4xl romantic:bg-white/[0.06] tease:border-[2.5px] tease:border-ink tease:bg-white">
        {opened ? <Eye className="size-8 text-accent" /> : <EyeOff className="size-8 text-muted" />}
      </div>
      <h1 className="font-display text-4xl tracking-tight sm:text-5xl romantic:italic tease:font-extrabold">{opened ? `${r.to} is deciding…` : `${r.to} hasn’t opened it yet`}</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        {opened ? `They opened your link ${ago(r.firstOpenedAt!)}. No answer yet — the No button is probably running for its life.` : 'Once they open it, you’ll see it here. This page refreshes on its own.'}
      </p>
      <div className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-accent" />
        </span>
        Watching live
      </div>
      {!opened && (
        <div className="mt-6">
          <Button
            variant="secondary"
            onClick={() => navigator.clipboard.writeText(linkUrl(r.id)).then(() => toast.success('Link copied 💌'), () => toast.error('Could not copy'))}
          >
            <Copy /> Copy their link again
          </Button>
        </div>
      )}
      <div className="surface-inset mx-auto mt-8 max-w-md p-4 text-left">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">You asked</p>
        <p className="mt-1 font-display text-xl romantic:italic tease:font-bold">
          <Heart className="mr-1.5 inline size-4 fill-accent text-accent" />
          {r.question.text}
        </p>
      </div>
    </motion.div>
  );
}

function Expiry({ at }: { at: number }) {
  const { h, m } = useCountdown(at);
  return (
    <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted">
      <Timer className="size-4" /> Everything is deleted in {h}h {m}m
    </p>
  );
}
