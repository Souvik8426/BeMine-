import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Sparkles as SparkIcon } from 'lucide-react';
import type { PublicProposal } from '../../shared/types';
import { api, ApiError } from '@/lib/api';
import { useTheme } from '@/lib/theme';
import { Envelope } from '@/components/Envelope';
import { ProposalGame } from '@/components/ProposalGame';
import { Button } from '@/components/ui/button';
import Gone from './Gone';

type State = { s: 'loading' } | { s: 'ok'; p: PublicProposal } | { s: 'gone'; reason: 'expired' | 'not_found' | 'error' };

export default function Proposal() {
  const { id = '' } = useParams();
  const { setTheme } = useTheme();
  const [state, setState] = useState<State>({ s: 'loading' });
  const [opened, setOpened] = useState(false);
  const [noCount, setNoCount] = useState(0);

  useEffect(() => {
    let alive = true;
    api
      .get(id)
      .then((p) => {
        if (!alive) return;
        setTheme(p.theme);
        setState({ s: 'ok', p });
        document.title = `A question for ${p.to} 💌`;
      })
      .catch((e) => {
        if (!alive) return;
        const code = e instanceof ApiError ? e.code : 'error';
        setState({ s: 'gone', reason: code === 'expired' ? 'expired' : code === 'not_found' ? 'not_found' : 'error' });
      });
    return () => {
      alive = false;
    };
  }, [id, setTheme]);

  if (state.s === 'gone') return <Gone reason={state.reason} />;

  if (state.s === 'loading')
    return (
      <main className="grid min-h-[80dvh] place-items-center px-4" aria-busy="true">
        <div className="flex flex-col items-center gap-6">
          <div className="h-4 w-32 animate-pulse rounded-full bg-white/10 tease:bg-black/10" />
          <div className="h-16 w-56 animate-pulse rounded-2xl bg-white/10 tease:bg-black/10" />
          <div className="mt-6 h-[190px] w-[280px] animate-pulse rounded-2xl bg-white/[0.07] tease:bg-black/[0.07]" />
        </div>
      </main>
    );

  const p = state.p;
  const reply = `YES 💖${noCount ? ` (okay fine, it took me ${noCount} ${noCount === 1 ? 'No' : 'No’s'})` : ''}`;

  return (
    <main className="mx-auto flex min-h-[85dvh] max-w-2xl flex-col items-center justify-center px-4 pb-16 pt-4">
      <AnimatePresence mode="wait">
        {!opened ? (
          <Envelope key="env" from={p.from} to={p.to} theme={p.theme} onOpen={() => setOpened(true)} />
        ) : (
          <motion.div
            key="game"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="surface w-full p-5 sm:p-10"
          >
            <ProposalGame
              data={p}
              onYes={(n) => {
                setNoCount(n);
                api.answer(p.id, n).catch(() => {});
              }}
              yesActions={
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                  <Button size="lg" shimmer asChild>
                    <a href={`https://wa.me/?text=${encodeURIComponent(reply)}`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle /> Tell {p.from}
                    </a>
                  </Button>
                  <Button size="lg" variant="secondary" asChild>
                    <Link to="/">
                      <SparkIcon /> Make your own
                    </Link>
                  </Button>
                </div>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
