import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Plus, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable } from '@/components/admin/data-table';
import { DataTableRowActions } from '@/components/admin/data-table-row-actions';
import { PageHeader } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/admin/status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import admin from '@/routes/admin';
import type { Paginated } from '@/types';

type AdminRow = {
    id: number;
    name: string;
    email: string;
    roles: string[];
    is_super_admin: boolean;
    granted_at: string | null;
};

type Props = {
    admins: Paginated<AdminRow>;
    filters: { search: string };
};

export default function AdminsIndex({ admins, filters }: Props) {
    const { t } = useLaravelReactI18n();
    const [adding, setAdding] = useState(false);
    const [revoking, setRevoking] = useState<AdminRow | null>(null);
    const form = useForm({ email: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(admin.admins.store.url(), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setAdding(false);
            },
        });
    };

    const columns: ColumnDef<AdminRow>[] = [
        {
            accessorKey: 'name',
            header: t('admin.admins.name'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="font-medium text-ink">{row.original.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {row.original.email}
                    </p>
                </div>
            ),
        },
        {
            id: 'role',
            header: t('admin.admins.role'),
            cell: ({ row }) => (
                <StatusBadge
                    status={
                        row.original.is_super_admin ? 'superadmin' : 'admin'
                    }
                />
            ),
        },
        {
            accessorKey: 'granted_at',
            header: t('admin.admins.granted_at'),
            meta: { className: 'hidden md:table-cell' },
            cell: ({ row }) =>
                row.original.granted_at
                    ? new Date(row.original.granted_at).toLocaleDateString(
                          'id-ID',
                          { dateStyle: 'medium' },
                      )
                    : '—',
        },
        {
            id: 'actions',
            header: () => (
                <span className="sr-only">{t('admin.common.actions')}</span>
            ),
            meta: { className: 'w-12 text-right' },
            cell: ({ row }) =>
                row.original.is_super_admin ? null : (
                    <DataTableRowActions
                        actions={[
                            {
                                label: t('admin.admins.revoke'),
                                icon: ShieldOff,
                                destructive: true,
                                onSelect: () => setRevoking(row.original),
                            },
                        ]}
                    />
                ),
        },
    ];

    return (
        <>
            <Head title={t('admin.admins.title')} />
            <PageHeader
                title={t('admin.admins.title')}
                description={t('admin.admins.description')}
                actions={
                    <Button
                        className="h-11 md:h-9"
                        onClick={() => setAdding(true)}
                    >
                        <Plus />
                        {t('admin.admins.add')}
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={admins}
                filters={filters}
                searchPlaceholder={t('admin.admins.search')}
            />

            <Dialog
                open={adding}
                onOpenChange={(open) => {
                    setAdding(open);
                    if (!open) {
                        form.reset();
                        form.clearErrors();
                    }
                }}
            >
                <DialogContent>
                    <form onSubmit={submit} className="flex flex-col gap-4">
                        <DialogHeader>
                            <DialogTitle>{t('admin.admins.add')}</DialogTitle>
                            <DialogDescription>
                                {t('admin.admins.add_description')}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="admin-email">
                                {t('admin.admins.email')}
                            </Label>
                            <Input
                                id="admin-email"
                                type="email"
                                autoComplete="off"
                                className="h-11 md:h-9"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                aria-invalid={!!form.errors.email}
                                required
                            />
                            <InputError message={form.errors.email} />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11 sm:h-9"
                                onClick={() => setAdding(false)}
                            >
                                {t('admin.common.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                className="h-11 sm:h-9"
                                disabled={form.processing}
                            >
                                {t('admin.admins.add')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={revoking !== null}
                onOpenChange={(open) => !open && setRevoking(null)}
                title={t('admin.admins.revoke_title')}
                description={t('admin.admins.revoke_description', {
                    name: revoking?.name ?? '',
                })}
                confirmLabel={t('admin.admins.revoke')}
                destructive
                onConfirm={() => {
                    if (revoking) {
                        router.delete(admin.admins.destroy.url(revoking.id), {
                            preserveScroll: true,
                        });
                    }
                    setRevoking(null);
                }}
            />
        </>
    );
}

AdminsIndex.layout = {
    breadcrumbs: [{ title: 'admin.admins.title' }],
};
