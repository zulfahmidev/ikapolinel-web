import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Page container: max 1200px, side gutter 16/24/32px (DESIGN.md 3.7). */
export function Container({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'mx-auto w-full max-w-300 px-4 md:px-6 lg:px-8',
                className,
            )}
            {...props}
        />
    );
}
