import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SectionHeadingProps = {
    title: ReactNode;
    subtitle?: ReactNode;
    align?: 'left' | 'center';
    as?: 'h1' | 'h2' | 'h3';
    className?: string;
};

/** Section title with the short 40×4px yellow accent bar above it. */
export function SectionHeading({
    title,
    subtitle,
    align = 'left',
    as: Heading = 'h2',
    className,
}: SectionHeadingProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3',
                align === 'center' && 'items-center text-center',
                className,
            )}
        >
            <span className="block h-1 w-10 bg-primary" aria-hidden="true" />
            <Heading
                className={cn(
                    'font-extrabold tracking-tight text-ink',
                    Heading === 'h1'
                        ? 'text-3xl md:text-4xl'
                        : 'text-2xl md:text-3xl',
                )}
            >
                {title}
            </Heading>
            {subtitle && <p className="max-w-2xl text-body">{subtitle}</p>}
        </div>
    );
}
