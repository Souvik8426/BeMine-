import { useState } from 'react';
import { motion } from 'motion/react';
import { Drawer } from 'vaul';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Check, Copy, ExternalLink, Lock, MessageCircle, Plus, QrCode, Share2, Timer } from 'lucide-react';
import type { Theme } from '../../../shared/types';
import { Button } from '@/components/ui/button';
import { Sparkles } from '@/components/effects/Sparkles';
import { RollingNumber } from '@/components/effects/RollingNumber';
import { useCountdown } from '@/lib/useCountdown';
import { linkUrl, resultUrl } from '@/lib/links';

interface Props {
  id: string;
  secret: string;
  expiresAt: number;
  to: string;
  theme: Theme;
  onNew: () => void;
}

async function copy(text: string, msg: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(msg);
    return true;
  } catch {
    toast.error('Could not copy — long-press the link to copy it');
    return false;
  }
}

export function ShareView({ id, secret, expiresAt, to, theme, onNew }: Props) {
  const url = linkUrl(id);
  const rUrl = resultUrl(id, secret);
  const { h, m, s } = useCountdown(expiresAt);
  const [copied, setCopied] = useState(false);
  const shareText = theme === 'romantic' ? `${to}, I have a question for you 💌` : `${to}. Answer this. Honestly. 😏`;
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;

  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } };

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto w-full max-w-2xl">
      <motion.div variants={item} className="mb-8 text-center">
        <div className="mb-4 inline-grid size-16 place-items-center rounded-2xl text-3xl romantic:bg-white/[0.07] romantic:ring-1 romantic:ring-white/10 tease:border-[2.5px] tease:border-ink tease:bg-accent-2 tease:shadow-[4px_4px_0_var(--ink)]">
          💌
        </div>
        <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl romantic:font-normal tease:font-extrabold">
          <Sparkles>
            <span className="text-gradient romantic:italic">It's ready.</span>
          </Sparkles>{' '}
          Send it to {to}.
        </h1>
        <p className="mt-3 text-muted">Only people with this exact link can open it.</p>
      </motion.div>

      {/* Link card */}
      <motion.div variants={item} className="surface p-5 sm:p-7">
        <div className="border-beam romantic:block tease:hidden" />
        <div className="surface-inset flex items-center gap-3 p-2 pl-4">
          <span className="min-w-0 flex-1 truncate font-mono text-[0.95rem] sm:text-base" title={url}>
            {url.replace(/^https?:\/\//, '')}
          </span>
          <Button
            size="md"
            onClick={async () => {
              if (await copy(url, 'Link copied 💌')) {
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }
            }}
          >
            {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Button variant="secondary" asChild>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle /> WhatsApp
            </a>
          </Button>
          {canShare ? (
            <Button variant="secondary" onClick={() => navigator.share({ title: 'BeMine', text: shareText, url }).catch(() => {})}>
              <Share2 /> Share…
            </Button>
          ) : (
            <Button variant="secondary" asChild>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Open
              </a>
            </Button>
          )}
          <Drawer.Root>
            <Drawer.Trigger asChild>
              <Button variant="secondary" className="col-span-2 sm:col-span-1">
                <QrCode /> QR code
              </Button>
            </Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />
              <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-md flex-col items-center rounded-t-[32px] bg-bg px-6 pb-10 pt-4 outline-none romantic:border-t romantic:border-white/10 tease:border-[2.5px] tease:border-b-0 tease:border-ink">
                <div className="mb-6 h-1.5 w-12 rounded-full bg-muted/40" />
                <Drawer.Title className="font-display text-3xl romantic:italic tease:font-extrabold">Scan to open</Drawer.Title>
                <Drawer.Description className="mt-1 text-sm text-muted">Point a phone camera at this.</Drawer.Description>
                <div className="mt-6 rounded-3xl bg-white p-5 tease:border-[2.5px] tease:border-ink tease:shadow-[5px_5px_0_var(--ink)]">
                  <QRCodeSVG value={url} size={220} fgColor="#1b1020" bgColor="#ffffff" level="M" marginSize={0} />
                </div>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted">
          <Timer className="size-4" />
          <span>Self-destructs in</span>
          <span className="inline-flex items-center font-semibold text-fg">
            <RollingNumber value={h} />:<RollingNumber value={m} />:<RollingNumber value={s} />
          </span>
        </div>
      </motion.div>

      {/* Secret result link */}
      <motion.div variants={item} className="surface mt-5 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl romantic:bg-accent/15 romantic:text-accent-2 tease:border-2 tease:border-ink tease:bg-accent-2">
            <Lock className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold">Your secret results link</h3>
            <p className="mt-0.5 text-sm text-muted">See if {to} said yes, and how many times they pressed No. Keep this one to yourself 🤫</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => copy(rUrl, 'Secret link copied 🤫')}>
                <Copy /> Copy
              </Button>
              <Button size="sm" variant="ghost" asChild>
                <a href={rUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink /> Open results
                </a>
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="mt-8 text-center">
        <Button variant="ghost" onClick={onNew}>
          <Plus /> Make another one
        </Button>
      </motion.div>
    </motion.div>
  );
}
