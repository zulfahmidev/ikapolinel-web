import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

type PaginationProps = {
    paginator: Paginated<unknown>;
    className?: string;
};

const itemClasses =
    'inline-grid min-h-11 min-w-11 place-items-center rounded-lg px-3 font-semibold transition-colors duration-150';

function PageLink({
    url,
    label,
    children,
}: {
    url: string | null;
    label: string;
    children: ReactNode;
}) {
    if (!url) {
        return (
            <span
                className={cn(itemClasses, 'text-body opacity-50')}
                aria-disabled="true"
                aria-label={label}
            >
                {children}
            </span>
        );
    }

    return (
        <Link
            href={url}
            preserveState
            className={cn(itemClasses, 'text-ink hover:bg-surface')}
            aria-label={label}
        >
            {children}
        </Link>
    );
}

/** Pagination for a Laravel paginator: prev/next + "page x of y" on phones, numbers from `md`. */
export function Pagination({ paginator, className }: PaginationProps) {
    const { t } = useLaravelReactI18n();

    if (paginator.last_page <= 1) {
        return null;
    }

    const links = paginator.links;
    const previous = links[0];
    const next = links[links.length - 1];
    const pages = links.slice(1, -1);

    return (
        <nav
            aria-label={t('components.pagination.label')}
            className={cn(
                'flex items-center justify-between gap-2 md:justify-center',
                className,
            )}
        >
            <PageLink
                url={previous?.url ?? null}
                label={t('components.pagination.previous')}
            >
                <ChevronLeft
                    className="size-5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            </PageLink>
            <span className="text-sm text-body md:hidden">
                {t('components.pagination.page', {
                    current: String(paginator.current_page),
                    last: String(paginator.last_page),
                })}
            </span>
            <ul className="hidden items-center gap-1 md:flex">
                {pages.map((link, index) => (
                    <li key={`${link.label}-${index}`}>
                        {link.url === null ? (
                            <span className={cn(itemClasses, 'text-body')}>
                                {link.label}
                            </span>
                        ) : (
                            <Link
                                href={link.url}
                                preserveState
                                aria-current={link.active ? 'page' : undefined}
                                className={cn(
                                    itemClasses,
                                    link.active
                                        ? 'bg-ink text-background'
                                        : 'text-ink hover:bg-surface',
                                )}
                            >
                                {link.label}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
            <PageLink
                url={next?.url ?? null}
                label={t('components.pagination.next')}
            >
                <ChevronRight
                    className="size-5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            </PageLink>
        </nav>
    );
}
