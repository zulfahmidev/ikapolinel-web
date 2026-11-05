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

type Major = {
    id: number;
    name: string;
    code: string | null;
    study_programs_count: number;
};

type Props = {
    majors: Paginated<Major>;
    filters: { search: string };
};

export default function MajorsIndex({ majors, filters }: Props) {
    const [editing, setEditing] = useState<Major | 'new' | null>(null);
    const [deleting, setDeleting] = useState<Major | null>(null);
    const form = useForm({ name: '', code: '' });

    const open = (major: Major | 'new') => {
        form.clearErrors();
        form.setData(
            major === 'new'
                ? { name: '', code: '' }
                : { name: major.name, code: major.code ?? '' },
        );
        setEditing(major);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        };

        if (editing === 'new') {
            form.post(admin.majors.store.url(), options);
        } else if (editing) {
            form.put(admin.majors.update.url(editing.id), options);
        }
    };

    const columns: ColumnDef<Major>[] = [
        {
            accessorKey: 'name',
            header: 'Nama jurusan',
            cell: ({ row }) => (
                <span className="font-medium text-ink">
                    {row.original.name}
                </span>
            ),
        },
        {
            accessorKey: 'code',
            header: 'Kode',
            meta: { className: 'hidden sm:table-cell' },
            cell: ({ row }) => row.original.code ?? '—',
        },
        {
            accessorKey: 'study_programs_count',
            header: 'Jumlah prodi',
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
            <Head title="Jurusan" />
            <PageHeader
                title="Jurusan"
                description="Daftar jurusan di Politeknik Negeri Lhokseumawe."
                actions={
                    <Button className="h-11 md:h-9" onClick={() => open('new')}>
                        <Plus />
                        Tambah Jurusan
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={majors}
                filters={filters}
                searchPlaceholder="Cari jurusan..."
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
                                    ? 'Tambah Jurusan'
                                    : 'Ubah Jurusan'}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="major-name">Nama jurusan</Label>
                            <Input
                                id="major-name"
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
                        <div className="grid gap-2">
                            <Label htmlFor="major-code">Kode</Label>
                            <Input
                                id="major-code"
                                className="h-11 w-40 md:h-9"
                                value={form.data.code}
                                onChange={(event) =>
                                    form.setData('code', event.target.value)
                                }
                                aria-invalid={!!form.errors.code}
                            />
                            <InputError message={form.errors.code} />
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
                description="Data yang dihapus tidak dapat dikembalikan."
                confirmLabel="Hapus"
                destructive
                onConfirm={() => {
                    if (deleting) {
                        router.delete(admin.majors.destroy.url(deleting.id), {
                            preserveScroll: true,
                        });
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

MajorsIndex.layout = {
    breadcrumbs: [{ title: 'Jurusan' }],
};
