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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate } from '@/lib/utils';
import admin from '@/routes/admin';
import { show as jobShow } from '@/routes/jobs';
import type { Paginated } from '@/types';

type JobRow = {
    id: number;
    title: string;
    slug: string;
    company_name: string;
    location: string;
    status: 'draft' | 'published' | 'closed';
    is_open: boolean;
    deadline: string | null;
    updated_at: string | null;
};

type Props = {
    jobs: Paginated<JobRow>;
    filters: { search: string; status: string | null };
};

const ALL = 'all';

export default function JobsIndex({ jobs, filters }: Props) {
    const [deleting, setDeleting] = useState<JobRow | null>(null);

    const columns: ColumnDef<JobRow>[] = [
        {
            accessorKey: 'title',
            header: 'Posisi',
            meta: { className: 'whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex flex-col gap-0.5">
                    <Link
                        href={admin.jobs.edit.url(row.original.id)}
                        className="line-clamp-2 font-medium text-ink hover:underline"
                    >
                        {row.original.title}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                        {row.original.company_name} · {row.original.location}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'deadline',
            header: 'Batas waktu',
            meta: { className: 'hidden md:table-cell' },
            cell: ({ row }) =>
                row.original.deadline
                    ? formatDate(row.original.deadline)
                    : 'Tanpa batas waktu',
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) =>
                row.original.status === 'published' && !row.original.is_open ? (
                    <Badge
                        variant="outline"
                        className="border-ink/20 bg-ink/5 text-ink"
                    >
                        Kedaluwarsa
                    </Badge>
                ) : (
                    <StatusBadge status={row.original.status} />
                ),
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
                                    admin.jobs.edit.url(row.original.id),
                                ),
                        },
                        ...(row.original.status !== 'draft'
                            ? [
                                  {
                                      label: 'Lihat di situs',
                                      icon: ExternalLink,
                                      onSelect: () =>
                                          window.open(
                                              jobShow.url(row.original.slug),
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
            <Head title="Lowongan" />
            <PageHeader
                title="Lowongan"
                description="Lowongan yang melewati batas waktu otomatis ditutup."
                actions={
                    <Button className="h-11 md:h-9" asChild>
                        <Link href={admin.jobs.create.url()}>
                            <Plus />
                            Tambah Lowongan
                        </Link>
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={jobs}
                filters={filters}
                searchPlaceholder="Cari posisi atau perusahaan..."
                toolbar={
                    <>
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
                                <SelectItem value="closed">Ditutup</SelectItem>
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
                        router.delete(admin.jobs.destroy.url(deleting.id), {
                            preserveScroll: true,
                        });
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

JobsIndex.layout = {
    breadcrumbs: [{ title: 'Lowongan' }],
};
