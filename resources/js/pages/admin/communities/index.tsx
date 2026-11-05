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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import admin from '@/routes/admin';
import { show as communityShow } from '@/routes/communities';
import type { Option, Paginated } from '@/types';

type CommunityRow = {
    id: number;
    name: string;
    slug: string;
    summary: string;
    profile_photo_url: string | null;
    category: string | null;
    news_count: number;
    updated_at: string | null;
};

type Props = {
    communities: Paginated<CommunityRow>;
    filters: { search: string; category: number | null };
    categories: Option[];
};

const ALL = 'all';

export default function CommunitiesIndex({
    communities,
    filters,
    categories,
}: Props) {
    const { t } = useLaravelReactI18n();
    const getInitials = useInitials();
    const [deleting, setDeleting] = useState<CommunityRow | null>(null);

    const columns: ColumnDef<CommunityRow>[] = [
        {
            accessorKey: 'name',
            header: t('admin.communities.fields.name'),
            // Long titles wrap instead of widening the table.
            meta: { className: 'whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex min-w-48 items-center gap-3">
                    <Avatar className="size-10 shrink-0">
                        {row.original.profile_photo_url && (
                            <AvatarImage
                                src={row.original.profile_photo_url}
                                alt=""
                            />
                        )}
                        <AvatarFallback className="bg-primary text-xs font-bold text-ink">
                            {getInitials(row.original.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                        <Link
                            href={admin.communities.edit.url(row.original.id)}
                            className="font-medium text-ink hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <span className="line-clamp-1 text-xs text-muted-foreground">
                            {row.original.summary}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'category',
            header: t('admin.communities.fields.category'),
            meta: { className: 'hidden sm:table-cell' },
            cell: ({ row }) =>
                row.original.category ?? t('admin.communities.no_category'),
        },
        {
            accessorKey: 'news_count',
            header: t('admin.communities.news_count'),
            meta: { className: 'hidden md:table-cell' },
        },
        {
            accessorKey: 'updated_at',
            header: t('admin.communities.fields.updated_at'),
            meta: { className: 'hidden lg:table-cell whitespace-nowrap' },
            cell: ({ row }) =>
                row.original.updated_at
                    ? new Date(row.original.updated_at).toLocaleDateString(
                          'id-ID',
                          { day: 'numeric', month: 'short', year: 'numeric' },
                      )
                    : '—',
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
                                    admin.communities.edit.url(row.original.id),
                                ),
                        },
                        {
                            label: t('admin.communities.view_public'),
                            icon: ExternalLink,
                            onSelect: () =>
                                window.open(
                                    communityShow.url(row.original.slug),
                                    '_blank',
                                ),
                        },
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
            <Head title={t('admin.communities.title')} />
            <PageHeader
                title={t('admin.communities.title')}
                description={t('admin.communities.description')}
                actions={
                    <Button className="h-11 md:h-9" asChild>
                        <Link href={admin.communities.create.url()}>
                            <Plus />
                            {t('admin.communities.add')}
                        </Link>
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={communities}
                filters={filters}
                searchPlaceholder={t('admin.communities.search')}
                toolbar={
                    <Select
                        value={
                            filters.category ? String(filters.category) : ALL
                        }
                        onValueChange={(value) =>
                            visitTableQuery(filters, {
                                category: value === ALL ? null : value,
                            })
                        }
                    >
                        <SelectTrigger
                            className="h-11 w-full md:h-9 md:w-52"
                            aria-label={t('admin.communities.fields.category')}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>
                                {t('admin.communities.all_categories')}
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
                }
            />

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
                title={t('admin.common.delete_confirm_title')}
                description={t('admin.communities.delete_description')}
                confirmLabel={t('admin.common.delete')}
                destructive
                onConfirm={() => {
                    if (deleting) {
                        router.delete(
                            admin.communities.destroy.url(deleting.id),
                            { preserveScroll: true },
                        );
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

CommunitiesIndex.layout = {
    breadcrumbs: [{ title: 'admin.communities.title' }],
};
