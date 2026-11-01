import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors duration-150 select-none disabled:pointer-events-none aria-disabled:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                primary:
                    'bg-primary text-ink hover:bg-primary-dark disabled:bg-surface disabled:text-body',
                dark: 'bg-ink text-background hover:bg-body disabled:bg-surface disabled:text-body',
                outline:
                    'border border-ink bg-transparent text-ink hover:bg-surface disabled:border-border disabled:text-body',
                ghost: 'text-ink hover:bg-surface disabled:text-body',
                danger: 'bg-destructive text-background hover:bg-destructive/90 disabled:bg-surface disabled:text-body',
            },
            size: {
                sm: 'min-h-9 px-3 text-sm pointer-coarse:min-h-11',
                md: 'min-h-11 px-5 text-base',
                lg: 'min-h-12 px-6 text-lg',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    },
);

export type ButtonProps = ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
        loading?: boolean;
    };

export function Button({
    className,
    variant,
    size,
    asChild = false,
    loading = false,
    disabled,
    type = 'button',
    children,
    ...props
}: ButtonProps) {
    const classes = cn(buttonVariants({ variant, size }), className);

    if (asChild) {
        return (
            <Slot className={classes} {...props}>
                {children}
            </Slot>
        );
    }

    return (
        <button
            type={type}
            className={classes}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...props}
        >
            {loading && (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
            )}
            {children}
        </button>
    );
}
