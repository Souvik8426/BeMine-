import type { ReactNode } from 'react';
import { Tooltip as T } from 'radix-ui';

export function TooltipProvider({ children }: { children: ReactNode }) {
  return <T.Provider delayDuration={250}>{children}</T.Provider>;
}

export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          sideOffset={8}
          className="z-50 rounded-lg px-2.5 py-1.5 text-xs font-medium shadow-xl data-[state=delayed-open]:animate-in romantic:bg-[#2a0f1d] romantic:text-white romantic:ring-1 romantic:ring-white/10 tease:border-2 tease:border-ink tease:bg-accent-2 tease:text-ink"
        >
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
