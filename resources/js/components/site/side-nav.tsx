import { Link, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { isActivePath } from '@/components/site/site-nav';
import { cn } from '@/lib/utils';

export type SideNavItem = {
    title: string;
    href: string;
    icon?: LucideIcon;
};

type SideNavProps = {
    items: SideNavItem[];
    label: string;
    className?: string;
};

/** Vertical list from `lg`; horizontally scrolling tabs on smaller screens (DESIGN.md 3.7). */
export function SideNav({ items, label, className }: SideNavProps) {
    const { url } = usePage();

    return (
        <nav aria-label={label} className={className}>
            <ul className="-mx-4 flex overflow-x-auto overflow-y-hidden px-4 shadow-[inset_0_-1px_0_var(--color-border)] md:mx-0 md:px-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:shadow-none">
                {items.map((item) => {
                    const active = isActivePath(url, item.href);
                    const Icon = item.icon;

                    return (
                        <li key={item.href} className="shrink-0">
                            <Link
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex min-h-11 items-center gap-3 border-b-2 px-4 font-semibold whitespace-nowrap transition-colors duration-150 lg:rounded-lg lg:border-b-0 lg:border-l-4 lg:px-3',
                                    active
                                        ? 'border-primary text-ink lg:bg-surface'
                                        : 'border-transparent text-body hover:text-ink lg:hover:bg-surface',
                                )}
                            >
                                {Icon && (
                                    <Icon
                                        className="hidden size-5 lg:block"
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                )}
                                {item.title}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
