import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ProposalGame, type GameData } from '@/components/ProposalGame';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

/** A live, playable phone mockup of exactly what the recipient will see. */
export function PhonePreview({ data, loadingGifs, className }: { data: GameData; loadingGifs?: boolean; className?: string }) {
  const [round, setRound] = useState(0);
  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="relative w-[340px] max-w-full rounded-[52px] p-[10px] romantic:bg-gradient-to-b romantic:from-[#3a1a29] romantic:to-[#1a0a12] romantic:shadow-[0_50px_120px_-30px_rgb(0_0_0/0.9),0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.12)] tease:border-[3px] tease:border-ink tease:bg-[#1b1020] tease:shadow-[10px_10px_0_var(--accent)]">
        <div className="relative h-[660px] overflow-hidden rounded-[42px]">
          {/* screen background */}
          <div
            className="absolute inset-0"
            style={
              data.theme === 'romantic'
                ? { background: 'radial-gradient(120% 80% at 20% 0%, #8f1d4c 0%, #3a0b22 45%, #12050c 100%)' }
                : { backgroundColor: '#fff5e8', backgroundImage: 'radial-gradient(rgb(27 16 32 / .14) 1.2px, transparent 1.3px)', backgroundSize: '18px 18px' }
            }
          />
          {/* status bar + dynamic island */}
          <div className="relative z-10 flex items-center justify-between px-7 pt-3.5 text-[11px] font-semibold text-fg">
            <span>9:41</span>
            <span className="h-[26px] w-[92px] rounded-full bg-black" />
            <span className="tracking-tighter">●●● ▮</span>
          </div>
          <div className="scrollbar-none relative z-10 h-[calc(100%-40px)] overflow-y-auto px-5 pb-8 pt-6">
            <ProposalGame key={round} data={data} compact loadingGifs={loadingGifs} />
          </div>
        </div>
      </div>
      <Button variant="ghost" size="sm" className="mt-4" onClick={() => setRound((r) => r + 1)}>
        <RotateCcw /> Replay preview
      </Button>
    </div>
  );
}
