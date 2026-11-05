import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, Reorder, motion } from 'motion/react';
import { Drawer } from 'vaul';
import { toast } from 'sonner';
import { ArrowDown, Eye, Loader2, Plus, RotateCcw, Send, ShieldCheck, Timer, Zap } from 'lucide-react';
import type { CreateResponse, Gif, Theme } from '../../shared/types';
import { LIMITS } from '../../shared/types';
import { useTheme } from '@/lib/theme';
import { PRESETS, pickIdea } from '@/lib/presets';
import { gifSlots, isUntouched, makeDraft, newStep, toInput, validateDraft, type Draft, type DraftStep } from '@/lib/draft';
import { useGifs } from '@/lib/gifStore';
import { api, ApiError } from '@/lib/api';
import { loadLinks, saveLink } from '@/lib/links';
import { Section } from '@/components/create/Section';
import { ThemePicker } from '@/components/create/ThemePicker';
import { StepRow, StepTools } from '@/components/create/StepRow';
import { PhonePreview } from '@/components/create/PhonePreview';
import { ShareView } from '@/components/create/ShareView';
import { Button } from '@/components/ui/button';
import { CharCount, Input, Label, Textarea } from '@/components/ui/field';
import { Sparkles } from '@/components/effects/Sparkles';
import type { GameData } from '@/components/ProposalGame';
import { RecentLinks } from '@/components/create/RecentLinks';

export default function Create() {
  const { theme, setTheme } = useTheme();
  const [draft, setDraft] = useState<Draft>(() => makeDraft(theme));
  const [created, setCreated] = useState<(CreateResponse & { to: string; theme: Theme }) | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const builderRef = useRef<HTMLDivElement>(null);
  const preset = PRESETS[draft.theme];

  const slots = useMemo(() => gifSlots(draft), [draft]);
  const searched = useGifs(slots);
  // A hand-picked GIF always wins over search results.
  const gifs = searched.map((g, i) => (slots[i].pinned ? { gif: slots[i].pinned!, loading: false, count: g.count } : g));
  const anyLoading = gifs.some((g) => g.loading);
  const allSteps = [draft.question, ...draft.noSteps, draft.yes];

  /** Props for StepTools at slot position i. */
  const toolsFor = (i: number, label: string, onIdea: () => void) => {
    const step = allSteps[i];
    const slot = slots[i];
    return {
      gif: gifs[i].gif,
      gifCount: gifs[i].count,
      loading: gifs[i].loading,
      pinned: !!step.pinned,
      onShuffle: () => shuffle(step),
      onIdea,
      picker: {
        label,
        theme: draft.theme,
        mood: slot.mood,
        auto: slot.auto,
        custom: step.gifQuery,
        onPick: (gif: Gif, query: string | null) => patchStep(step.id, { pinned: gif, gifQuery: query }),
        onAuto: () => patchStep(step.id, { pinned: null, gifQuery: null, gifIndex: 0 }),
      },
    };
  };

  const gameData: GameData = useMemo(() => {
    const input = toInput(draft, gifs.map((g) => g.gif));
    return { ...input, from: draft.from, to: draft.to, question: { ...input.question, text: draft.question.text || '…' } };
  }, [draft, gifs]);

  // ── mutations ──
  const patch = (p: Partial<Draft>) => {
    setError(null);
    setDraft((d) => ({ ...d, ...p }));
  };
  const patchStep = (id: string, p: Partial<DraftStep>) =>
    setDraft((d) => ({
      ...d,
      question: d.question.id === id ? { ...d.question, ...p } : d.question,
      yes: d.yes.id === id ? { ...d.yes, ...p } : d.yes,
      noSteps: d.noSteps.map((s) => (s.id === id ? { ...s, ...p } : s)),
    }));
  const shuffle = (s: DraftStep) => patchStep(s.id, { gifIndex: s.gifIndex + 1 });

  const changeTheme = (t: Theme, origin: { x: number; y: number }) => {
    if (t === draft.theme) return;
    setTheme(t, origin);
    setDraft((d) => (isUntouched(d) ? makeDraft(t, d) : { ...d, theme: t }));
  };

  const resetLines = () => {
    setDraft((d) => ({ ...d, noSteps: PRESETS[d.theme].noSteps.map(newStep) }));
    toast('Lines reset to the theme’s defaults');
  };

  const submit = async () => {
    const problem = validateDraft(draft);
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.create(toInput(draft, gifs.map((g) => g.gif)));
      saveLink({ id: res.id, secret: res.resultSecret, to: draft.to.trim(), expiresAt: res.expiresAt });
      setCreated({ ...res, to: draft.to.trim(), theme: draft.theme });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      const code = e instanceof ApiError ? e.code : 'unknown';
      setError(
        code === 'rate_limited'
          ? 'Whoa, Cupid. Too many links this hour — try again a bit later.'
          : code === 'network'
            ? 'Could not reach the server. Check your connection and try again.'
            : 'Something went wrong creating your link. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <main className="px-4 pb-24 pt-10 sm:pt-16">
        <ShareView
          id={created.id}
          secret={created.resultSecret}
          expiresAt={created.expiresAt}
          to={created.to}
          theme={created.theme}
          onNew={() => {
            setCreated(null);
            setDraft(makeDraft(draft.theme));
          }}
        />
      </main>
    );
  }

  return (
    <main className="pb-32">
      {/* ── Hero ── */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 text-center sm:pb-20 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold romantic:rounded-full romantic:border romantic:border-white/12 romantic:bg-white/[0.06] romantic:text-fg/80 romantic:backdrop-blur tease:rounded-full tease:border-2 tease:border-ink tease:bg-white tease:shadow-[2px_2px_0_var(--ink)]"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-accent" />
          </span>
          Free · no sign-up · vanishes in 48h
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl text-balance font-display text-[3.1rem] leading-[0.98] tracking-tight sm:text-7xl md:text-[5.5rem] romantic:font-normal tease:font-extrabold tease:tracking-[-0.03em]"
        >
          Ask them.{' '}
          <Sparkles>
            <span className="text-gradient romantic:italic">They can't say no.</span>
          </Sparkles>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mx-auto mt-6 max-w-xl text-balance text-base text-muted sm:text-lg"
        >
          Write your question, pick a vibe, send the link. They can press <em>No</em>… for a while. Then the button gets a mind of its own.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" shimmer onClick={() => builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            Start writing <ArrowDown />
          </Button>
          <MobilePreviewButton data={gameData} loading={anyLoading} label="See it in action" />
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-muted"
        >
          <li className="flex items-center gap-2">
            <Zap className="size-4 text-accent" /> GIFs that match your words
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-accent" /> Private, unguessable link
          </li>
          <li className="flex items-center gap-2">
            <Timer className="size-4 text-accent" /> Self-destructs in 48h
          </li>
        </motion.ul>

        <RecentLinks initial={loadLinks()} />
      </section>

      {/* ── Builder ── */}
      <div ref={builderRef} className="mx-auto grid max-w-6xl scroll-mt-24 gap-8 px-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <Section n={1} title="Pick the vibe" sub="Changes the whole look — colours, fonts, animations and GIFs.">
            <ThemePicker value={draft.theme} onChange={changeTheme} />
          </Section>

          <Section n={2} title="Who’s this between?">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="from" hint={<CharCount value={draft.from} max={LIMITS.name} />}>
                  Your name
                </Label>
                <Input id="from" placeholder="e.g. Arjun" value={draft.from} maxLength={LIMITS.name} onChange={(e) => patch({ from: e.target.value })} autoComplete="given-name" />
              </div>
              <div>
                <Label htmlFor="to" hint={<CharCount value={draft.to} max={LIMITS.name} />}>
                  Their name
                </Label>
                <Input id="to" placeholder="e.g. Meera" value={draft.to} maxLength={LIMITS.name} onChange={(e) => patch({ to: e.target.value })} autoComplete="off" />
              </div>
            </div>
          </Section>

          <Section n={3} title="The big question" sub="The first thing they see.">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex-1">
                <Textarea
                  aria-label="Your question"
                  className="min-h-[88px] font-display text-xl romantic:text-2xl tease:font-semibold"
                  value={draft.question.text}
                  maxLength={LIMITS.text}
                  placeholder={preset.question}
                  onChange={(e) => patchStep(draft.question.id, { text: e.target.value })}
                />
              </div>
              <div className="flex justify-end">
                <StepTools {...toolsFor(0, 'The big question', () => patchStep(draft.question.id, { text: pickIdea(preset.questionIdeas, draft.question.text) }))} />
              </div>
            </div>
          </Section>

          <Section
            n={4}
            title="If they press No…"
            sub="Each No shows the next line. Once they run out, the No button starts running away."
            aside={
              <Button variant="ghost" size="sm" onClick={resetLines} className="hidden sm:inline-flex">
                <RotateCcw /> Reset
              </Button>
            }
          >
            <Reorder.Group axis="y" values={draft.noSteps} onReorder={(noSteps) => patch({ noSteps })} className="flex flex-col gap-3">
              <AnimatePresence initial={false}>
                {draft.noSteps.map((s, i) => (
                  <StepRow
                    key={s.id}
                    step={s}
                    index={i}
                    canDelete={draft.noSteps.length > LIMITS.minNoSteps}
                    onText={(text) => patchStep(s.id, { text })}
                    onDelete={() => patch({ noSteps: draft.noSteps.filter((x) => x.id !== s.id) })}
                    {...toolsFor(i + 1, `After No #${i + 1}`, () => patchStep(s.id, { text: pickIdea(preset.noIdeas, s.text) }))}
                  />
                ))}
              </AnimatePresence>
            </Reorder.Group>
            <div className="mt-4 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={draft.noSteps.length >= LIMITS.maxNoSteps}
                onClick={() => {
                  const used = new Set(draft.noSteps.map((s) => s.text));
                  const next = preset.noIdeas.find((t) => !used.has(t)) ?? '';
                  patch({ noSteps: [...draft.noSteps, newStep(next)] });
                }}
              >
                <Plus /> Add a line
              </Button>
              <span className="text-xs text-muted tabular-nums">
                {draft.noSteps.length}/{LIMITS.maxNoSteps}
              </span>
            </div>
          </Section>

          <Section n={5} title="When they finally say Yes" sub="Your message, signed with your name.">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex-1">
                <Textarea
                  aria-label="Message after yes"
                  className="min-h-[110px]"
                  value={draft.yes.text}
                  maxLength={LIMITS.yesMessage}
                  onChange={(e) => patchStep(draft.yes.id, { text: e.target.value })}
                />
                <p className="mt-1.5 text-right text-xs text-muted">
                  <CharCount value={draft.yes.text} max={LIMITS.yesMessage} />
                </p>
              </div>
              <div className="flex justify-end">
                <StepTools {...toolsFor(allSteps.length - 1, 'When they say Yes', () => patchStep(draft.yes.id, { text: pickIdea(preset.yesIdeas, draft.yes.text) }))} />
              </div>
            </div>
          </Section>

          {/* Create */}
          <motion.div layout className="surface overflow-hidden p-6 text-center sm:p-8">
            <h3 className="font-display text-3xl tracking-tight romantic:italic tease:font-extrabold">Ready to send it?</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">You’ll get a private link to share. It stops working after 48 hours, and everything is deleted.</p>
            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mx-auto mt-4 max-w-md rounded-xl px-4 py-2.5 text-sm font-medium romantic:bg-accent/15 romantic:text-[#ffc2d4] tease:border-2 tease:border-ink tease:bg-[#ffe0ee]"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="xl" shimmer onClick={submit} disabled={submitting} className="w-full sm:w-auto">
                {submitting ? <Loader2 className="animate-spin" /> : <Send />}
                {submitting ? 'Creating…' : 'Create my link'}
              </Button>
              <div className="lg:hidden">
                <MobilePreviewButton data={gameData} loading={anyLoading} label="Preview" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Live preview (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">Live preview · try pressing No</p>
            <PhonePreview data={gameData} loadingGifs={anyLoading} />
          </div>
        </aside>
      </div>
    </main>
  );
}

function MobilePreviewButton({ data, loading, label }: { data: GameData; loading: boolean; label: string }) {
  return (
    <Drawer.Root>
      <Drawer.Trigger asChild>
        <Button size="lg" variant="secondary" className="lg:hidden">
          <Eye /> {label}
        </Button>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[94dvh] flex-col rounded-t-[32px] bg-bg outline-none romantic:border-t romantic:border-white/10 tease:border-[2.5px] tease:border-b-0 tease:border-ink">
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-muted/40" />
          <Drawer.Title className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">Live preview · try pressing No</Drawer.Title>
          <Drawer.Description className="sr-only">A playable preview of what they will see.</Drawer.Description>
          <div className="overflow-y-auto px-4 pb-8 pt-4">
            <PhonePreview data={data} loadingGifs={loading} />
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
