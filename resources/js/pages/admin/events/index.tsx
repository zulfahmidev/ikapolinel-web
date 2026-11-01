import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable } from '@/components/admin/data-table';
import { visitTableQuery } from '@/components/admin/data-table-query';
import { DataTableRowActions } from '@/components/admin/data-table-row-actions';
import { PageHeader } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate, formatTime } from '@/lib/utils';
import admin from '@/routes/admin';
import { show as eventShow } from '@/routes/events';
import type { Paginated } from '@/types';

type EventRow = {
    id: number;
    title: string;
    slug: string;
    status: 'draft' | 'published';
    starts_at: string;
    ends_at: string;
    has_ended: boolean;
    location_type: string;
    communities_count: number;
};

type Props = {
    events: Paginated<EventRow>;
    filters: { search: string; status: string | null; tab: string | null };
};

const ALL = 'all';

export default function EventsIndex({ events, filters }: Props) {
    const { t } = useLaravelReactI18n();
    const [deleting, setDeleting] = useState<EventRow | null>(null);

    const columns: ColumnDef<EventRow>[] = [
        {
            accessorKey: 'title',
            header: t('admin.events.fields.title'),
            meta: { className: 'whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex flex-col gap-0.5">
                    <Link
                        href={admin.events.edit.url(row.original.id)}
                        className="line-clamp-2 font-medium text-ink hover:underline"
                    >
                        {row.original.title}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                        {t(`enums.location_type.${row.original.location_type}`)}
                        {row.original.communities_count > 0 &&
                            ` · ${t('admin.events.communities_count', {
                                count: String(row.original.communities_count),
                            })}`}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'starts_at',
            header: t('admin.events.fields.schedule'),
            meta: { className: 'hidden md:table-cell' },
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span>{formatDate(row.original.starts_at)}</span>
                    <span className="text-xs text-muted-foreground">
                        {formatTime(row.original.starts_at)}
                        {row.original.has_ended &&
                            ` · ${t('admin.events.ended')}`}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'status',
            header: t('admin.events.fields.status'),
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            id: 'actions',
            header: () => (
                <span className="sr-only">{t('admin.common.actions')}</span>
            ),
            meta: { className: 'w-12 text-right' },
            cell: ({ row }) => (
                <DataTableRowActions
                    actions={[
                        {
                            label: t('admin.common.edit'),
                            icon: Pencil,
                            onSelect: () =>
                                router.visit(
                                    admin.events.edit.url(row.original.id),
                                ),
                        },
                        ...(row.original.status === 'published'
                            ? [
                                  {
                                      label: t('admin.events.view_public'),
                                      icon: ExternalLink,
                                      onSelect: () =>
                                          window.open(
                                              eventShow.url(row.original.slug),
                                              '_blank',
                                          ),
                                  },
                              ]
                            : []),
                        {
                            label: t('admin.common.delete'),
                            icon: Trash2,
                            destructive: true,
                            onSelect: () => setDeleting(row.original),
                        },
                    ]}
                />
            ),
        },
    ];

    return (
        <>
            <Head title={t('admin.events.title')} />
            <PageHeader
                title={t('admin.events.title')}
                description={t('admin.events.description')}
                actions={
                    <Button className="h-11 md:h-9" asChild>
                        <Link href={admin.events.create.url()}>
                            <Plus />
                            {t('admin.events.add')}
                        </Link>
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={events}
                filters={filters}
                searchPlaceholder={t('admin.events.search')}
                toolbar={
                    <>
                        <Select
                            value={filters.tab ?? ALL}
                            onValueChange={(value) =>
                                visitTableQuery(filters, {
                                    tab: value === ALL ? null : value,
                                })
                            }
                        >
                            <SelectTrigger
                                className="h-11 w-full md:h-9 md:w-44"
                                aria-label={t('admin.events.fields.schedule')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('admin.events.all_times')}
                                </SelectItem>
                                <SelectItem value="upcoming">
                                    {t('admin.events.upcoming')}
                                </SelectItem>
                                <SelectItem value="past">
                                    {t('admin.events.past')}
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={filters.status ?? ALL}
                            onValueChange={(value) =>
                                visitTableQuery(filters, {
                                    status: value === ALL ? null : value,
                                })
                            }
                        >
                            <SelectTrigger
                                className="h-11 w-full md:h-9 md:w-44"
                                aria-label={t('admin.events.fields.status')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('admin.events.all_statuses')}
                                </SelectItem>
                                <SelectItem value="published">
                                    {t('admin.status.published')}
                                </SelectItem>
                                <SelectItem value="draft">
                                    {t('admin.status.draft')}
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </>
                }
            />

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
                title={t('admin.common.delete_confirm_title')}
                description={t('admin.common.delete_confirm_description')}
                confirmLabel={t('admin.common.delete')}
                destructive
                onConfirm={() => {
                    if (deleting) {
                        router.delete(admin.events.destroy.url(deleting.id), {
                            preserveScroll: true,
                        });
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

EventsIndex.layout = {
    breadcrumbs: [{ title: 'admin.events.title' }],
};
