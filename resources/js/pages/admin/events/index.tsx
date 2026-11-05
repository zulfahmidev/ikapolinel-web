import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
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
import { locationTypeLabels } from '@/lib/labels';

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
    const [deleting, setDeleting] = useState<EventRow | null>(null);

    const columns: ColumnDef<EventRow>[] = [
        {
            accessorKey: 'title',
            header: 'Judul',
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
                        {locationTypeLabels[row.original.location_type]}
                        {row.original.communities_count > 0 &&
                            ` · ${String(row.original.communities_count)} komunitas`}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'starts_at',
            header: 'Waktu',
            meta: { className: 'hidden md:table-cell' },
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span>{formatDate(row.original.starts_at)}</span>
                    <span className="text-xs text-muted-foreground">
                        {formatTime(row.original.starts_at)}
                        {row.original.has_ended && ' · Selesai'}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            id: 'actions',
            header: () => <span className="sr-only">Aksi</span>,
            meta: { className: 'w-12 text-right' },
            cell: ({ row }) => (
                <DataTableRowActions
                    actions={[
                        {
                            label: 'Ubah',
                            icon: Pencil,
                            onSelect: () =>
                                router.visit(
                                    admin.events.edit.url(row.original.id),
                                ),
                        },
                        ...(row.original.status === 'published'
                            ? [
                                  {
                                      label: 'Lihat di situs',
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
                            label: 'Hapus',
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
            <Head title="Acara" />
            <PageHeader
                title="Acara"
                description="Acara tampil di halaman Acara dan di setiap komunitas yang dikaitkan."
                actions={
                    <Button className="h-11 md:h-9" asChild>
                        <Link href={admin.events.create.url()}>
                            <Plus />
                            Tambah Acara
                        </Link>
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={events}
                filters={filters}
                searchPlaceholder="Cari judul acara..."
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
                                aria-label="Waktu"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>Semua waktu</SelectItem>
                                <SelectItem value="upcoming">
                                    Akan datang
                                </SelectItem>
                                <SelectItem value="past">
                                    Sudah lewat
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
                                aria-label="Status"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    Semua status
                                </SelectItem>
                                <SelectItem value="published">
                                    Terbit
                                </SelectItem>
                                <SelectItem value="draft">Draf</SelectItem>
                            </SelectContent>
                        </Select>
                    </>
                }
            />

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
                title="Hapus data ini?"
                description="Data yang dihapus tidak dapat dikembalikan."
                confirmLabel="Hapus"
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
    breadcrumbs: [{ title: 'Acara' }],
};
