import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn('field', className)} {...p} />
));
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...p }, ref) => <textarea ref={ref} className={cn('field resize-none', className)} rows={2} {...p} />,
);
Textarea.displayName = 'Textarea';

export function Label({ htmlFor, children, hint }: { htmlFor?: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-sm font-semibold tracking-tight text-fg">
        {children}
      </label>
      {hint && <span className="text-xs tabular-nums text-muted">{hint}</span>}
    </div>
  );
}

export function CharCount({ value, max }: { value: string; max: number }) {
  const left = max - value.length;
  return <span className={cn(left < 15 && 'text-accent')}>{left}</span>;
}
