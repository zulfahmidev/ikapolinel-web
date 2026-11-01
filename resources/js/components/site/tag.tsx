import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TagProps = {
    href?: NonNullable<InertiaLinkProps['href']>;
    className?: string;
    children: ReactNode;
};

/** Category / community label: surface pill, never yellow. */
export function Tag({ href, className, children }: TagProps) {
    const classes = cn(
        'inline-flex min-h-7 items-center rounded-full bg-surface px-3 text-sm font-medium text-ink',
        className,
    );

    if (href) {
        return (
            <Link
                href={href}
                className={cn(
                    classes,
                    'transition-colors hover:bg-border pointer-coarse:min-h-11',
                )}
            >
                {children}
            </Link>
        );
    }

    return <span className={classes}>{children}</span>;
}
