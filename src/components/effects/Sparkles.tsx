import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface Spark {
  id: number;
  x: number;
  y: number;
  size: number;
}

/** Wraps text with little twinkling sparkles (Magic UI–style). */
export function Sparkles({ children, color = 'var(--accent-2)' }: { children: ReactNode; color?: string }) {
  const reduce = useReducedMotion();
  const [sparks, setSparks] = useState<Spark[]>([]);
  useEffect(() => {
    if (reduce) return;
    let id = 0;
    const make = () => ({ id: id++, x: Math.random() * 100, y: Math.random() * 100, size: 8 + Math.random() * 10 });
    setSparks(Array.from({ length: 5 }, make));
    const t = setInterval(() => setSparks((s) => [...s.slice(1), make()]), 650);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <span className="relative inline-block">
      {sparks.map((s) => (
        <motion.svg
          key={s.id}
          viewBox="0 0 24 24"
          className="pointer-events-none absolute"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, color }}
          initial={{ scale: 0, rotate: 0, opacity: 0 }}
          animate={{ scale: [0, 1, 0], rotate: [0, 90], opacity: [0, 1, 0] }}
          transition={{ duration: 1.4, ease: 'easeInOut' }}
        >
          <path fill="currentColor" d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
        </motion.svg>
      ))}
      <span className="relative">{children}</span>
    </span>
  );
}
