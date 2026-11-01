import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { visitTableQuery } from '@/components/admin/data-table-query';
import type { TableFilters } from '@/components/admin/data-table-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function DataTableToolbar({
    filters,
    searchPlaceholder,
    children,
}: {
    filters: TableFilters;
    searchPlaceholder?: string;
    children?: ReactNode;
}) {
    const { t } = useLaravelReactI18n();
    const initial = String(filters.search ?? '');
    const [search, setSearch] = useState(initial);
    const filtersRef = useRef(filters);
    filtersRef.current = filters;

    useEffect(() => {
        if (search === initial) {
            return;
        }

        const id = window.setTimeout(() => {
            visitTableQuery(filtersRef.current, { search });
        }, 350);

        return () => window.clearTimeout(id);
    }, [search, initial]);

    const hasFilters = Object.entries(filters).some(
        ([key, value]) =>
            !['sort', 'direction', 'page'].includes(key) &&
            value !== null &&
            value !== undefined &&
            value !== '',
    );

    return (
        <div className="flex flex-col gap-2 p-3 md:flex-row md:flex-wrap md:items-center">
            {searchPlaceholder !== undefined && (
                <div className="relative w-full md:max-w-xs">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={searchPlaceholder}
                        aria-label={searchPlaceholder}
                        className="h-11 pl-9 md:h-9"
                    />
                </div>
            )}
            {children}
            {hasFilters && (
                <Button
                    variant="ghost"
                    className="h-11 md:h-9"
                    onClick={() => {
                        setSearch('');
                        visitTableQuery(
                            {},
                            {
                                sort: filters.sort,
                                direction: filters.direction,
                            },
                        );
                    }}
                >
                    <X />
                    {t('admin.common.reset')}
                </Button>
            )}
        </div>
    );
}
