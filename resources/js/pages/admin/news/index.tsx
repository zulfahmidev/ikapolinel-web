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
    const { t } = useLaravelReactI18n();
    const [deleting, setDeleting] = useState<NewsRow | null>(null);

    const columns: ColumnDef<NewsRow>[] = [
        {
            accessorKey: 'title',
            header: t('admin.news.fields.title'),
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
                        {row.original.category ?? t('admin.news.no_category')}
                        {row.original.communities_count > 0 &&
                            ` · ${t('admin.news.communities_count', {
                                count: String(row.original.communities_count),
                            })}`}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'status',
            header: t('admin.news.fields.status'),
            cell: ({ row }) =>
                row.original.status === 'published' && !row.original.is_live ? (
                    <Badge
                        variant="outline"
                        className="border-primary bg-primary/25 text-ink"
                    >
                        {t('admin.news.scheduled')}
                    </Badge>
                ) : (
                    <StatusBadge status={row.original.status} />
                ),
        },
        {
            accessorKey: 'published_at',
            header: t('admin.news.fields.published_at'),
            meta: { className: 'hidden md:table-cell whitespace-nowrap' },
            cell: ({ row }) => formatDate(row.original.published_at),
        },
        {
            accessorKey: 'updated_at',
            header: t('admin.news.fields.updated_at'),
            meta: { className: 'hidden lg:table-cell whitespace-nowrap' },
            cell: ({ row }) => formatDate(row.original.updated_at),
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
                                    admin.news.edit.url(row.original.id),
                                ),
                        },
                        ...(row.original.is_live
                            ? [
                                  {
                                      label: t('admin.news.view_public'),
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
            <Head title={t('admin.news.title')} />
            <PageHeader
                title={t('admin.news.title')}
                description={t('admin.news.description')}
                actions={
                    <Button className="h-11 md:h-9" asChild>
                        <Link href={admin.news.create.url()}>
                            <Plus />
                            {t('admin.news.add')}
                        </Link>
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={news}
                filters={filters}
                searchPlaceholder={t('admin.news.search')}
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
                                aria-label={t('admin.news.fields.status')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('admin.news.all_statuses')}
                                </SelectItem>
                                <SelectItem value="published">
                                    {t('admin.status.published')}
                                </SelectItem>
                                <SelectItem value="draft">
                                    {t('admin.status.draft')}
                                </SelectItem>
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
                                aria-label={t('admin.news.fields.category')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('admin.news.all_categories')}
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
                title={t('admin.common.delete_confirm_title')}
                description={t('admin.common.delete_confirm_description')}
                confirmLabel={t('admin.common.delete')}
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
    breadcrumbs: [{ title: 'admin.news.title' }],
};
