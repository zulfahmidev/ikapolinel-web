import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable } from '@/components/admin/data-table';
import { DataTableRowActions } from '@/components/admin/data-table-row-actions';
import { PageHeader } from '@/components/admin/page-header';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';
import type { Paginated } from '@/types';

type Category = {
    id: number;
    name: string;
    slug: string;
    communities_count: number;
};

type Props = {
    categories: Paginated<Category>;
    filters: { search: string };
};

export default function CommunityCategoriesIndex({
    categories,
    filters,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [editing, setEditing] = useState<Category | 'new' | null>(null);
    const [deleting, setDeleting] = useState<Category | null>(null);
    const form = useForm({ name: '' });

    const open = (category: Category | 'new') => {
        form.clearErrors();
        form.setData({ name: category === 'new' ? '' : category.name });
        setEditing(category);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        };

        if (editing === 'new') {
            form.post(admin.communityCategories.store.url(), options);
        } else if (editing) {
            form.put(admin.communityCategories.update.url(editing.id), options);
        }
    };

    const columns: ColumnDef<Category>[] = [
        {
            accessorKey: 'name',
            header: t('admin.community_categories.name'),
            cell: ({ row }) => (
                <span className="font-medium text-ink">
                    {row.original.name}
                </span>
            ),
        },
        {
            accessorKey: 'slug',
            header: t('admin.community_categories.slug'),
            meta: { className: 'hidden sm:table-cell font-mono text-xs' },
        },
        {
            accessorKey: 'communities_count',
            header: t('admin.community_categories.communities_count'),
            meta: { className: 'hidden md:table-cell' },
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
                            onSelect: () => open(row.original),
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
            <Head title={t('admin.community_categories.title')} />
            <PageHeader
                title={t('admin.community_categories.title')}
                description={t('admin.community_categories.description')}
                actions={
                    <Button className="h-11 md:h-9" onClick={() => open('new')}>
                        <Plus />
                        {t('admin.community_categories.add')}
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={categories}
                filters={filters}
                searchPlaceholder={t('admin.community_categories.search')}
            />

            <Dialog
                open={editing !== null}
                onOpenChange={(isOpen) => !isOpen && setEditing(null)}
            >
                <DialogContent>
                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <DialogHeader>
                            <DialogTitle>
                                {editing === 'new'
                                    ? t('admin.community_categories.add')
                                    : t('admin.community_categories.edit')}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="category-name">
                                {t('admin.community_categories.name')}
                            </Label>
                            <Input
                                id="category-name"
                                className="h-11 md:h-9"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                aria-invalid={!!form.errors.name}
                                required
                            />
                            <InputError message={form.errors.name} />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11 sm:h-9"
                                onClick={() => setEditing(null)}
                            >
                                {t('admin.common.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                className="h-11 sm:h-9"
                                disabled={form.processing}
                            >
                                {t('admin.common.save')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
                title={t('admin.common.delete_confirm_title')}
                description={t('admin.community_categories.delete_description')}
                confirmLabel={t('admin.common.delete')}
                destructive
                onConfirm={() => {
                    if (deleting) {
                        router.delete(
                            admin.communityCategories.destroy.url(deleting.id),
                            {
                                preserveScroll: true,
                            },
                        );
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

CommunityCategoriesIndex.layout = {
    breadcrumbs: [{ title: 'admin.community_categories.title' }],
};
