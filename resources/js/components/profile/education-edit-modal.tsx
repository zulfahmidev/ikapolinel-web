import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { EditModal } from '@/components/profile/edit-modal';
import { Button } from '@/components/site/button';
import { ConfirmModal } from '@/components/site/confirm-modal';
import { Field } from '@/components/site/field';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import educations from '@/routes/profile/educations';
import type { EducationData } from '@/types';

type FormData = {
    institution: string;
    degree: string;
    field_of_study: string;
    start_year: string;
    end_year: string;
};

const lastYear = new Date().getFullYear() + 7;
const years = Array.from({ length: lastYear - 1950 + 1 }, (_, index) => {
    const year = String(lastYear - index);

    return { value: year, label: year };
});

/** Add (entry = null) or edit one other education; editing also offers delete. */
export function EducationEditModal({
    entry,
    open,
    onOpenChange,
}: {
    entry: EducationData | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const form = useForm<FormData>({
        institution: entry?.institution ?? '',
        degree: entry?.degree ?? '',
        field_of_study: entry?.field_of_study ?? '',
        start_year: entry?.start_year ? String(entry.start_year) : '',
        end_year: entry?.end_year ? String(entry.end_year) : '',
    });

    const submit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (entry) {
            form.put(educations.update.url(entry.id), options);
        } else {
            form.post(educations.store.url(), options);
        }
    };

    return (
        <>
            <EditModal
                open={open}
                onOpenChange={onOpenChange}
                title={entry ? 'Edit Pendidikan' : 'Tambah Pendidikan'}
                processing={form.processing}
                onSubmit={submit}
                extraAction={
                    entry && (
                        <Button
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => setConfirming(true)}
                        >
                            Hapus
                        </Button>
                    )
                }
            >
                <Field
                    id="edu-institution"
                    label="Institusi"
                    error={form.errors.institution}
                    required
                >
                    <TextInput
                        value={form.data.institution}
                        onChange={(event) =>
                            form.setData('institution', event.target.value)
                        }
                    />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        id="edu-degree"
                        label="Jenjang"
                        hint="Mis. S1, S2, D4."
                        error={form.errors.degree}
                    >
                        <TextInput
                            value={form.data.degree}
                            onChange={(event) =>
                                form.setData('degree', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="edu-field"
                        label="Jurusan/bidang studi"
                        error={form.errors.field_of_study}
                    >
                        <TextInput
                            value={form.data.field_of_study}
                            onChange={(event) =>
                                form.setData(
                                    'field_of_study',
                                    event.target.value,
                                )
                            }
                        />
                    </Field>
                    <Field
                        id="edu-start"
                        label="Tahun mulai"
                        error={form.errors.start_year}
                    >
                        <Select
                            value={form.data.start_year}
                            placeholder="Pilih tahun"
                            options={years}
                            onChange={(event) =>
                                form.setData('start_year', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="edu-end"
                        label="Tahun selesai"
                        hint="Kosongkan bila masih berjalan."
                        error={form.errors.end_year}
                    >
                        <Select
                            value={form.data.end_year}
                            placeholder="Pilih tahun"
                            options={years}
                            onChange={(event) =>
                                form.setData('end_year', event.target.value)
                            }
                        />
                    </Field>
                </div>
            </EditModal>
            {entry && (
                <ConfirmModal
                    open={confirming}
                    onOpenChange={setConfirming}
                    title="Hapus pendidikan?"
                    message={`"${entry.institution}" akan dihapus dari profil Anda.`}
                    confirmLabel="Hapus"
                    variant="danger"
                    processing={deleting}
                    onConfirm={() => {
                        setDeleting(true);
                        router.delete(educations.destroy.url(entry.id), {
                            preserveScroll: true,
                            onFinish: () => setDeleting(false),
                            onSuccess: () => {
                                setConfirming(false);
                                onOpenChange(false);
                            },
                        });
                    }}
                />
            )}
        </>
    );
}
