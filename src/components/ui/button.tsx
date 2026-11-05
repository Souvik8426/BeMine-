import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/cn';

export const buttonVariants = cva(
  'focus-ring relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[transform,box-shadow,background-color,opacity] duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.1em] [&_svg]:shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        primary: cn(
          'overflow-hidden text-accent-fg',
          'romantic:rounded-full romantic:bg-[linear-gradient(135deg,#ff6b9a,#e8336f_55%,#c41d5c)] romantic:shadow-[0_10px_40px_-8px_rgb(255_79_135/0.65),inset_0_1px_0_rgb(255_255_255/0.35)] romantic:hover:shadow-[0_14px_50px_-6px_rgb(255_79_135/0.8),inset_0_1px_0_rgb(255_255_255/0.35)] romantic:hover:-translate-y-0.5 romantic:active:translate-y-0',
          'tease:rounded-[14px] tease:border-[2.5px] tease:border-ink tease:bg-accent tease:shadow-[4px_4px_0_var(--ink)] tease:hover:-translate-x-0.5 tease:hover:-translate-y-0.5 tease:hover:shadow-[6px_6px_0_var(--ink)] tease:active:translate-x-[3px] tease:active:translate-y-[3px] tease:active:shadow-[1px_1px_0_var(--ink)]',
        ),
        secondary: cn(
          'text-fg',
          'romantic:rounded-full romantic:border romantic:border-white/12 romantic:bg-white/[0.07] romantic:hover:bg-white/[0.12] romantic:backdrop-blur-md',
          'tease:rounded-[14px] tease:border-[2.5px] tease:border-ink tease:bg-white tease:shadow-[3px_3px_0_var(--ink)] tease:hover:bg-accent-2 tease:active:translate-x-[2px] tease:active:translate-y-[2px] tease:active:shadow-[1px_1px_0_var(--ink)]',
        ),
        ghost: cn('text-muted hover:text-fg', 'romantic:rounded-full romantic:hover:bg-white/[0.07]', 'tease:rounded-[12px] tease:hover:bg-black/[0.06]'),
      },
      size: {
        sm: 'h-9 px-3.5 text-sm',
        md: 'h-11 px-5 text-[0.95rem]',
        lg: 'h-14 px-7 text-base',
        xl: 'h-16 px-9 text-lg',
        icon: 'size-10',
        'icon-sm': 'size-8 text-sm',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  shimmer?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, shimmer, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), shimmer && 'shimmer romantic:shimmer', className)}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
