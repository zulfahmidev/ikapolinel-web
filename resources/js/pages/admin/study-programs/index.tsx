import { Head, router, useForm } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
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
import { studyLevelLabels } from '@/lib/labels';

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
            header: 'Nama program studi',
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
            header: 'Jurusan',
            meta: { className: 'hidden md:table-cell' },
        },
        {
            accessorKey: 'level',
            header: 'Jenjang',
            meta: { className: 'hidden sm:table-cell' },
            cell: ({ row }) => studyLevelLabels[row.original.level],
        },
        {
            accessorKey: 'is_active',
            header: 'Status',
            cell: ({ row }) => (
                <StatusBadge
                    status={row.original.is_active ? 'active' : 'inactive'}
                />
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
            <Head title="Program Studi" />
            <PageHeader
                title="Program Studi"
                description="Prodi lama tetap disimpan (nonaktif) karena alumni lama lulus dari prodi tersebut."
                actions={
                    <Button className="h-11 md:h-9" onClick={() => open('new')}>
                        <Plus />
                        Tambah Prodi
                    </Button>
                }
            />

            <DataTable
                columns={columns}
                data={studyPrograms}
                filters={filters}
                searchPlaceholder="Cari prodi..."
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
                                aria-label="Jurusan"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>
                                    Semua jurusan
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
                                aria-label="Status"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={ALL}>Semua</SelectItem>
                                <SelectItem value="active">Aktif</SelectItem>
                                <SelectItem value="inactive">
                                    Nonaktif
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
                                    ? 'Tambah Prodi'
                                    : 'Ubah Prodi'}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-2">
                            <Label htmlFor="program-major">Jurusan</Label>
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
                                    <SelectValue placeholder="Pilih..." />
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
                                Nama program studi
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
                            <Label htmlFor="program-level">Jenjang</Label>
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
                                    <SelectValue placeholder="Pilih..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {levels.map((level) => (
                                        <SelectItem key={level} value={level}>
                                            {studyLevelLabels[level]}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.level} />
                        </div>
                        <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
                            <div>
                                <Label htmlFor="program-active">Aktif</Label>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Prodi nonaktif tidak bisa dipilih pemohon
                                    baru.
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
    breadcrumbs: [{ title: 'Program Studi' }],
};
