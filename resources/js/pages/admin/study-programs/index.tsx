import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable } from '@/components/admin/data-table';
import { visitTableQuery } from '@/components/admin/data-table-query';
import { DataTableRowActions } from '@/components/admin/data-table-row-actions';
import { PageHeader } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/admin/status-badge';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import admin from '@/routes/admin';
import type { Option, Paginated } from '@/types';

type StudyProgram = {
    id: number;
    major_id: number;
    major_name: string;
    name: string;
    level: string;
    is_active: boolean;
};

type Props = {
    studyPrograms: Paginated<StudyProgram>;
    majors: Option[];
    levels: string[];
    filters: { search: string; status: string; major_id: number | null };
};

type FormData = {
    major_id: string;
    name: string;
    level: string;
    is_active: boolean;
};

const ALL = 'all';
const emptyForm: FormData = {
    major_id: '',
    name: '',
    level: '',
    is_active: true,
};

export default function StudyProgramsIndex({
    studyPrograms,
    majors,
    levels,
    filters,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [editing, setEditing] = useState<StudyProgram | 'new' | null>(null);
    const [deleting, setDeleting] = useState<StudyProgram | null>(null);
    const form = useForm<FormData>(emptyForm);

    const open = (program: StudyProgram | 'new') => {
        form.clearErrors();
        form.setData(
            program === 'new'
                ? {
                      ...emptyForm,
                      major_id: filters.major_id
                          ? String(filters.major_id)
                          : '',
                  }
                : {
                      major_id: String(program.major_id),
                      name: program.name,
                      level: program.level,
                      is_active: program.is_active,
                  },
        );
        setEditing(program);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        };

        if (editing === 'new') {
            form.post(admin.studyPrograms.store.url(), options);
        } else if (editing) {
            form.put(admin.studyPrograms.update.url(editing.id), options);
        }
    };

    const columns: ColumnDef<StudyProgram>[] = [
        {
            accessorKey: 'name',
            header: t('admin.study_programs.name'),
            cell: ({ row }) => (
                <div className="min-w-0">
                    <p className="font-medium text-ink">{row.original.name}</p>
                    <p className="text-xs text-muted-foreground md:hidden">
                        {row.original.major_name}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'major_name',
            header: t('admin.study_programs.major'),
            meta: { className: 'hidden md:table-cell' },
        },
        {
            accessorKey: 'level',
            header: t('admin.study_programs.level'),
            meta: { className: 'hidden sm:table-cell' },
            cell: ({ row }) => t(`enums.study_level.${row.original.level}`),
        },
        {
            accessorKey: 'is_active',
            header: t('admin.study_programs.status'),
            cell: ({ row }) => (
                <StatusBadge
                    status={row.original.is_active ? 'active' : 'inactive'}
                />
            ),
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
            <Head title={t('admin.study_programs.title')} />
            <PageHeader
                title={t('admin.study_programs.title')}
                description={t('admin.study_programs.description')}
                actions={
                    <Button className="h-11 md:h-9" onClick={() => open('new')}>
                        <Plus />
                        {t('admin.study_programs.add')}
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={studyPrograms}
                filters={filters}
                searchPlaceholder={t('admin.study_programs.search')}
                toolbar={
                    <>
                        <Select
                            value={
                                filters.major_id
                                    ? String(filters.major_id)
                                    : ALL
                            }
                            onValueChange={(value) =>
                                visitTableQuery(filters, {
                                    major_id: value === ALL ? null : value,
                                })
                            }
                        >
                            <SelectTrigger
                                className="h-11 w-full md:h-9 md:w-56"
                                aria-label={t('admin.study_programs.major')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('admin.study_programs.all_majors')}
                                </SelectItem>
                                {majors.map((major) => (
                                    <SelectItem
                                        key={major.value}
                                        value={String(major.value)}
                                    >
                                        {major.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select
                            value={filters.status || ALL}
                            onValueChange={(value) =>
                                visitTableQuery(filters, {
                                    status: value === ALL ? null : value,
                                })
                            }
                        >
                            <SelectTrigger
                                className="h-11 w-full md:h-9 md:w-40"
                                aria-label={t('admin.study_programs.status')}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    {t('admin.common.all')}
                                </SelectItem>
                                <SelectItem value="active">
                                    {t('admin.status.active')}
                                </SelectItem>
                                <SelectItem value="inactive">
                                    {t('admin.status.inactive')}
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </>
                }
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
                                    ? t('admin.study_programs.add')
                                    : t('admin.study_programs.edit')}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="program-major">
                                {t('admin.study_programs.major')}
                            </Label>
                            <Select
                                value={form.data.major_id}
                                onValueChange={(value) =>
                                    form.setData('major_id', value)
                                }
                            >
                                <SelectTrigger
                                    id="program-major"
                                    className="h-11 w-full md:h-9"
                                    aria-invalid={!!form.errors.major_id}
                                >
                                    <SelectValue
                                        placeholder={t(
                                            'admin.common.select_placeholder',
                                        )}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {majors.map((major) => (
                                        <SelectItem
                                            key={major.value}
                                            value={String(major.value)}
                                        >
                                            {major.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.major_id} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="program-name">
                                {t('admin.study_programs.name')}
                            </Label>
                            <Input
                                id="program-name"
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
                            <Label htmlFor="program-level">
                                {t('admin.study_programs.level')}
                            </Label>
                            <Select
                                value={form.data.level}
                                onValueChange={(value) =>
                                    form.setData('level', value)
                                }
                            >
                                <SelectTrigger
                                    id="program-level"
                                    className="h-11 w-full md:h-9"
                                    aria-invalid={!!form.errors.level}
                                >
                                    <SelectValue
                                        placeholder={t(
                                            'admin.common.select_placeholder',
                                        )}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {levels.map((level) => (
                                        <SelectItem key={level} value={level}>
                                            {t(`enums.study_level.${level}`)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.level} />
                        </div>
                        <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
                            <div>
                                <Label htmlFor="program-active">
                                    {t('admin.study_programs.is_active')}
                                </Label>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t('admin.study_programs.is_active_help')}
                                </p>
                            </div>
                            <Switch
                                id="program-active"
                                checked={form.data.is_active}
                                onCheckedChange={(checked) =>
                                    form.setData('is_active', checked)
                                }
                            />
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
                        router.delete(
                            admin.studyPrograms.destroy.url(deleting.id),
                            { preserveScroll: true },
                        );
                    }
                    setDeleting(null);
                }}
            />
        </>
    );
}

StudyProgramsIndex.layout = {
    breadcrumbs: [{ title: 'admin.study_programs.title' }],
};
