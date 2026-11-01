import {
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';
import type { ColumnDef, RowData } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { DataTablePagination } from '@/components/admin/data-table-pagination';
import { visitTableQuery } from '@/components/admin/data-table-query';
import type { TableFilters } from '@/components/admin/data-table-query';
import { DataTableToolbar } from '@/components/admin/data-table-toolbar';
import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

declare module '@tanstack/react-table' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface ColumnMeta<TData extends RowData, TValue> {
        /** Classes for both <th> and <td>, e.g. 'hidden md:table-cell'. */
        className?: string;
        /** Server-side sort key; makes the header clickable. */
        sortKey?: string;
    }
}

type DataTableProps<T> = {
    columns: ColumnDef<T>[];
    data: Paginated<T>;
    /** Current query values, used to keep filters while navigating. */
    filters?: TableFilters;
    /** Shows the search box when set. */
    searchPlaceholder?: string;
    /** Extra filter controls rendered in the toolbar. */
    toolbar?: ReactNode;
    onRowClick?: (row: T) => void;
};

/**
 * Admin list table: TanStack Table for rendering, with search, filters,
 * sorting and pagination done on the server through the query string.
 */
export function DataTable<T>({
    columns,
    data,
    filters = {},
    searchPlaceholder,
    toolbar,
    onRowClick,
}: DataTableProps<T>) {
    const { t } = useLaravelReactI18n();
    const table = useReactTable({
        data: data.data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
    });

    const toggleSort = (key: string) => {
        const direction =
            filters.sort === key && filters.direction === 'asc'
                ? 'desc'
                : 'asc';
        visitTableQuery(filters, { sort: key, direction });
    };

    const showToolbar = searchPlaceholder !== undefined || toolbar;

    return (
        <Card className="gap-0 overflow-hidden py-0">
            {showToolbar && (
                <DataTableToolbar
                    filters={filters}
                    searchPlaceholder={searchPlaceholder}
                >
                    {toolbar}
                </DataTableToolbar>
            )}
            <div className="overflow-x-auto border-t border-border">
                <Table>
                    <TableHeader className="bg-muted/60">
                        {table.getHeaderGroups().map((group) => (
                            <TableRow key={group.id}>
                                {group.headers.map((header) => {
                                    const meta = header.column.columnDef.meta;
                                    const sortKey = meta?.sortKey;
                                    const label = header.isPlaceholder
                                        ? null
                                        : flexRender(
                                              header.column.columnDef.header,
                                              header.getContext(),
                                          );

                                    return (
                                        <TableHead
                                            key={header.id}
                                            className={cn(
                                                'px-3',
                                                meta?.className,
                                            )}
                                        >
                                            {sortKey ? (
                                                <button
                                                    type="button"
                                                    className="inline-flex min-h-9 items-center gap-1 font-medium"
                                                    onClick={() =>
                                                        toggleSort(sortKey)
                                                    }
                                                >
                                                    {label}
                                                    {filters.sort !==
                                                    sortKey ? (
                                                        <ArrowUpDown className="size-3.5 text-muted-foreground" />
                                                    ) : filters.direction ===
                                                      'desc' ? (
                                                        <ArrowDown className="size-3.5" />
                                                    ) : (
                                                        <ArrowUp className="size-3.5" />
                                                    )}
                                                </button>
                                            ) : (
                                                label
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    className={cn(
                                        onRowClick && 'cursor-pointer',
                                    )}
                                    onClick={
                                        onRowClick
                                            ? () => onRowClick(row.original)
                                            : undefined
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className={cn(
                                                'px-3 py-2.5',
                                                cell.column.columnDef.meta
                                                    ?.className,
                                            )}
                                        >
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center text-muted-foreground"
                                >
                                    {t('admin.common.no_results')}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
            <DataTablePagination data={data} />
        </Card>
    );
}
