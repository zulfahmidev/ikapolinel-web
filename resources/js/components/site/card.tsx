import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type CardProps = ComponentProps<'div'> & {
    /** Hover state for clickable cards: dark gold border + soft shadow. */
    interactive?: boolean;
};

/** Flat white card with a 1px border and 12px corners. */
export function Card({ interactive = false, className, ...props }: CardProps) {
    return (
        <div
            className={cn(
                'rounded-xl border border-border bg-background',
                interactive &&
                    'transition duration-200 hover:border-primary-dark hover:shadow-md',
                className,
            )}
            {...props}
        />
    );
}
