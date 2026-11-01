/**
 * JSON shape of a Laravel LengthAwarePaginator.
 */
export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
};

/** `{ value, label }` pairs used by selects and comboboxes. */
export type Option<V = number> = {
    value: V;
    label: string;
};
