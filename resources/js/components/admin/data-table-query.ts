import { router } from '@inertiajs/react';

export type TableFilterValue = string | number | null | undefined;
export type TableFilters = Record<string, TableFilterValue>;

function clean(query: TableFilters): Record<string, string | number> {
    return Object.fromEntries(
        Object.entries(query).filter(
            (entry): entry is [string, string | number] =>
                entry[1] !== null && entry[1] !== undefined && entry[1] !== '',
        ),
    );
}

/**
 * Visit the current admin list with a new query string, following the
 * convention `?search=&status=&sort=&direction=&page=` (server side).
 * Changing any filter returns to page 1 unless `page` is part of the patch.
 */
export function visitTableQuery(
    current: TableFilters,
    patch: TableFilters,
): void {
    const next: TableFilters = { ...current, page: undefined, ...patch };

    router.get(window.location.pathname, clean(next), {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}
