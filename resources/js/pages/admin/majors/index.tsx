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
    const { t } = useLaravelReactI18n();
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
            header: t('admin.majors.name'),
            cell: ({ row }) => (
                <span className="font-medium text-ink">
                    {row.original.name}
                </span>
            ),
        },
        {
            accessorKey: 'code',
            header: t('admin.majors.code'),
            meta: { className: 'hidden sm:table-cell' },
            cell: ({ row }) => row.original.code ?? '—',
        },
        {
            accessorKey: 'study_programs_count',
            header: t('admin.majors.study_programs_count'),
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
            <Head title={t('admin.majors.title')} />
            <PageHeader
                title={t('admin.majors.title')}
                description={t('admin.majors.description')}
                actions={
                    <Button className="h-11 md:h-9" onClick={() => open('new')}>
                        <Plus />
                        {t('admin.majors.add')}
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={majors}
                filters={filters}
                searchPlaceholder={t('admin.majors.search')}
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
                                    ? t('admin.majors.add')
                                    : t('admin.majors.edit')}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="major-name">
                                {t('admin.majors.name')}
                            </Label>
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
                            <Label htmlFor="major-code">
                                {t('admin.majors.code')}
                            </Label>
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
                description={t('admin.common.delete_confirm_description')}
                confirmLabel={t('admin.common.delete')}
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
    breadcrumbs: [{ title: 'admin.majors.title' }],
};
