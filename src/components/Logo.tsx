import { Link } from 'react-router';

export function Logo() {
  return (
    <Link to="/" className="focus-ring group inline-flex items-center gap-2 rounded-lg" aria-label="BeMine home">
      <span className="relative grid size-9 place-items-center rounded-xl romantic:bg-gradient-to-br romantic:from-[#ff6b9a] romantic:to-[#b3164f] romantic:shadow-[0_6px_24px_-4px_rgb(255_79_135/0.7)] tease:border-[2.5px] tease:border-ink tease:bg-accent tease:shadow-[3px_3px_0_var(--ink)]">
        <svg viewBox="0 0 24 24" className="heartbeat size-5 text-white">
          <path fill="currentColor" d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.3 4 6.4 4c2.3 0 4 1.3 5.6 3.3C13.6 5.3 15.3 4 17.6 4c4.1 0 6 4.4 4.4 7.7C19.5 16.4 12 21 12 21Z" />
        </svg>
      </span>
      <span className="font-display text-2xl leading-none tracking-tight romantic:italic tease:font-extrabold">BeMine</span>
    </Link>
  );
}
