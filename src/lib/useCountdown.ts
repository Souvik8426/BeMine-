import { useEffect, useState } from 'react';

export function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, target - now);
  const s = Math.floor(ms / 1000);
  return { ms, h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
