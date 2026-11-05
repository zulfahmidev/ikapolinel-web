import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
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
            header: 'Nama kategori',
            cell: ({ row }) => (
                <span className="font-medium text-ink">
                    {row.original.name}
                </span>
            ),
        },
        {
            accessorKey: 'slug',
            header: 'Slug',
            meta: { className: 'hidden sm:table-cell font-mono text-xs' },
        },
        {
            accessorKey: 'communities_count',
            header: 'Jumlah komunitas',
            meta: { className: 'hidden md:table-cell' },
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
                            onSelect: () => open(row.original),
                        },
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
            <Head title="Kategori Komunitas" />
            <PageHeader
                title="Kategori Komunitas"
                description="Kategori dipakai untuk menyaring komunitas di situs."
                actions={
                    <Button className="h-11 md:h-9" onClick={() => open('new')}>
                        <Plus />
                        Tambah Kategori
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={categories}
                filters={filters}
                searchPlaceholder="Cari kategori..."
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
                                    ? 'Tambah Kategori'
                                    : 'Ubah Kategori'}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="category-name">Nama kategori</Label>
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
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                className="h-11 sm:h-9"
                                disabled={form.processing}
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
                title="Hapus data ini?"
                description="Komunitas dalam kategori ini tetap ada, tetapi menjadi tanpa kategori."
                confirmLabel="Hapus"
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
    breadcrumbs: [{ title: 'Kategori Komunitas' }],
};
