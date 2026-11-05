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
import admin from '@/routes/admin';
import { show as newsShow } from '@/routes/news';
import type { Option, Paginated } from '@/types';

type NewsRow = {
    id: number;
    title: string;
    slug: string;
    status: 'draft' | 'published';
    is_live: boolean;
    published_at: string | null;
    updated_at: string | null;
    category: string | null;
    communities_count: number;
};

type Props = {
    news: Paginated<NewsRow>;
    filters: {
        search: string;
        status: string | null;
        category: number | null;
    };
    categories: Option[];
};

const ALL = 'all';

const formatDate = (value: string | null) =>
    value
        ? new Date(value).toLocaleString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
          })
        : '—';

export default function NewsIndex({ news, filters, categories }: Props) {
    const [deleting, setDeleting] = useState<NewsRow | null>(null);

    const columns: ColumnDef<NewsRow>[] = [
        {
            accessorKey: 'title',
            header: 'Judul',
            // Long titles wrap instead of widening the table.
            meta: { className: 'whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex flex-col gap-0.5">
                    <Link
                        href={admin.news.edit.url(row.original.id)}
                        className="line-clamp-2 font-medium text-ink hover:underline"
                    >
                        {row.original.title}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                        {row.original.category ?? 'Tanpa kategori'}
                        {row.original.communities_count > 0 &&
                            ` · ${String(row.original.communities_count)} komunitas`}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) =>
                row.original.status === 'published' && !row.original.is_live ? (
                    <Badge
                        variant="outline"
                        className="border-primary bg-primary/25 text-ink"
                    >
                        Terjadwal
                    </Badge>
                ) : (
                    <StatusBadge status={row.original.status} />
                ),
        },
        {
            accessorKey: 'published_at',
            header: 'Tanggal terbit',
            meta: { className: 'hidden md:table-cell whitespace-nowrap' },
            cell: ({ row }) => formatDate(row.original.published_at),
        },
        {
            accessorKey: 'updated_at',
            header: 'Diperbarui',
            meta: { className: 'hidden lg:table-cell whitespace-nowrap' },
            cell: ({ row }) => formatDate(row.original.updated_at),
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
                                    admin.news.edit.url(row.original.id),
                                ),
                        },
                        ...(row.original.is_live
                            ? [
                                  {
                                      label: 'Lihat di situs',
                                      icon: ExternalLink,
                                      onSelect: () =>
                                          window.open(
                                              newsShow.url(row.original.slug),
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
            <Head title="Berita" />
            <PageHeader
                title="Berita"
                description="Berita tampil di halaman Berita dan di setiap komunitas yang dikaitkan."
                actions={
                    <Button className="h-11 md:h-9" asChild>
                        <Link href={admin.news.create.url()}>
                            <Plus />
                            Tambah Berita
                        </Link>
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={news}
                filters={filters}
                searchPlaceholder="Cari judul berita..."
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
                            </SelectContent>
                        </Select>
                        <Select
                            value={
                                filters.category
                                    ? String(filters.category)
                                    : ALL
                            }
                            onValueChange={(value) =>
                                visitTableQuery(filters, {
                                    category: value === ALL ? null : value,
                                })
                            }
                        >
                            <SelectTrigger
                                className="h-11 w-full md:h-9 md:w-52"
                                aria-label="Kategori"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    Semua kategori
                                </SelectItem>
                                {categories.map((category) => (
                                    <SelectItem
                                        key={category.value}
                                        value={String(category.value)}
                                    >
                                        {category.label}
                                    </SelectItem>
                                ))}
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
                        router.delete(admin.news.destroy.url(deleting.id), {
                            preserveScroll: true,
                        });
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

NewsIndex.layout = {
    breadcrumbs: [{ title: 'Berita' }],
};
