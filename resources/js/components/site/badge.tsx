import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const dots = {
    neutral: null,
    success: 'bg-success',
    warning: 'bg-primary-dark',
    danger: 'bg-destructive',
} as const;

type BadgeProps = ComponentProps<'span'> & {
    /** Status colour is carried by a small dot; text stays ink on surface (DESIGN.md 3.2). */
    variant?: keyof typeof dots;
};

export function Badge({
    variant = 'neutral',
    className,
    children,
    ...props
}: BadgeProps) {
    const dot = dots[variant];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink',
                className,
            )}
            {...props}
        >
            {dot && (
                <span
                    className={cn('size-2 rounded-full', dot)}
                    aria-hidden="true"
                />
            )}
            {children}
        </span>
    );
}
