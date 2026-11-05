import { useState } from 'react';
import { Link2 } from 'lucide-react';
import type { SavedLink } from '@/lib/links';
import { useCountdown } from '@/lib/useCountdown';

/** Links this browser created that are still alive — handy for finding the results page again. */
export function RecentLinks({ initial }: { initial: SavedLink[] }) {
  const [links] = useState(initial);
  if (!links.length) return null;
  return (
    <div className="mx-auto mt-10 max-w-xl">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted">Your active links</p>
      <div className="flex flex-wrap justify-center gap-2">
        {links.map((l) => (
          <Chip key={l.id} link={l} />
        ))}
      </div>
    </div>
  );
}

function Chip({ link }: { link: SavedLink }) {
  const { h, m } = useCountdown(link.expiresAt);
  return (
    <a
      href={`/r/${link.id}?s=${link.secret}`}
      className="focus-ring inline-flex items-center gap-2 px-3 py-1.5 text-sm transition romantic:rounded-full romantic:border romantic:border-white/12 romantic:bg-white/[0.05] romantic:hover:bg-white/[0.1] tease:rounded-full tease:border-2 tease:border-ink tease:bg-white tease:hover:bg-accent-2"
    >
      <Link2 className="size-3.5 text-accent" />
      <span className="font-medium">For {link.to}</span>
      <span className="tabular-nums text-muted">
        {h}h {m}m left
      </span>
    </a>
  );
}
