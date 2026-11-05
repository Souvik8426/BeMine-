import { motion } from 'motion/react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export default function Gone({ reason }: { reason: 'expired' | 'not_found' | 'error' }) {
  const copy = {
    expired: { e: '🥀', t: 'This one has vanished', d: 'BeMine links self-destruct 48 hours after they’re made. Whatever was asked here is gone for good.' },
    not_found: { e: '💨', t: 'Nothing here', d: 'This link doesn’t exist, or it already expired. Double-check you copied the whole thing.' },
    error: { e: '😵‍💫', t: 'Something went wrong', d: 'We couldn’t load this right now. Check your connection and try again in a moment.' },
  }[reason];
  return (
    <main className="grid min-h-[78dvh] place-items-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="surface max-w-md p-8 text-center sm:p-10">
        <motion.div className="text-7xl" animate={{ rotate: [-6, 6, -6], y: [0, 4, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
          {copy.e}
        </motion.div>
        <h1 className="mt-6 font-display text-4xl tracking-tight romantic:italic tease:font-extrabold">{copy.t}</h1>
        <p className="mt-3 text-muted">{copy.d}</p>
        <div className="mt-8 flex justify-center gap-3">
          {reason === 'error' && (
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try again
            </Button>
          )}
          <Button shimmer asChild>
            <Link to="/">Make your own 💌</Link>
          </Button>
        </div>
      </motion.div>
    </main>
  );
}
