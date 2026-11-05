import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { EditModal } from '@/components/profile/edit-modal';
import { Button } from '@/components/site/button';
import { Checkbox } from '@/components/site/checkbox';
import { ConfirmModal } from '@/components/site/confirm-modal';
import { Field } from '@/components/site/field';
import { MonthYearPicker } from '@/components/site/month-year-picker';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { Textarea } from '@/components/site/textarea';
import experiences from '@/routes/profile/experiences';
import type { WorkExperienceData } from '@/types';
import { employmentTypeLabels } from '@/lib/labels';

type FormData = {
    title: string;
    company: string;
    employment_type: string;
    location: string;
    start_date: string | null;
    end_date: string | null;
    is_current: boolean;
    description: string;
};

/** Add (entry = null) or edit one work experience; editing also offers delete. */
export function ExperienceEditModal({
    entry,
    employmentTypes,
    open,
    onOpenChange,
}: {
    entry: WorkExperienceData | null;
    employmentTypes: string[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const form = useForm<FormData>({
        title: entry?.title ?? '',
        company: entry?.company ?? '',
        employment_type: entry?.employment_type ?? '',
        location: entry?.location ?? '',
        start_date: entry?.start_date ?? null,
        end_date: entry?.end_date ?? null,
        is_current: entry?.is_current ?? false,
        description: entry?.description ?? '',
    });

    const submit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (entry) {
            form.put(experiences.update.url(entry.id), options);
        } else {
            form.post(experiences.store.url(), options);
        }
    };

    return (
        <>
            <EditModal
                open={open}
                onOpenChange={onOpenChange}
                title={
                    entry ? 'Edit Pengalaman Kerja' : 'Tambah Pengalaman Kerja'
                }
                processing={form.processing}
                onSubmit={submit}
                size="lg"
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
                    id="exp-title"
                    label="Posisi/jabatan"
                    error={form.errors.title}
                    required
                >
                    <TextInput
                        value={form.data.title}
                        onChange={(event) =>
                            form.setData('title', event.target.value)
                        }
                    />
                </Field>
                <Field
                    id="exp-company"
                    label="Perusahaan/instansi"
                    error={form.errors.company}
                    required
                >
                    <TextInput
                        value={form.data.company}
                        onChange={(event) =>
                            form.setData('company', event.target.value)
                        }
                    />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        id="exp-type"
                        label="Tipe pekerjaan"
                        error={form.errors.employment_type}
                    >
                        <Select
                            value={form.data.employment_type}
                            placeholder="Pilih tipe pekerjaan"
                            options={employmentTypes.map((value) => ({
                                value,
                                label: employmentTypeLabels[value],
                            }))}
                            onChange={(event) =>
                                form.setData(
                                    'employment_type',
                                    event.target.value,
                                )
                            }
                        />
                    </Field>
                    <Field
                        id="exp-location"
                        label="Lokasi"
                        error={form.errors.location}
                    >
                        <TextInput
                            value={form.data.location}
                            onChange={(event) =>
                                form.setData('location', event.target.value)
                            }
                        />
                    </Field>
                </div>
                <Checkbox
                    id="exp-current"
                    label="Saya masih bekerja di sini"
                    checked={form.data.is_current}
                    onCheckedChange={(checked) =>
                        form.setData('is_current', checked === true)
                    }
                />
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        id="exp-start"
                        label="Mulai"
                        error={form.errors.start_date}
                        required
                    >
                        <MonthYearPicker
                            value={form.data.start_date}
                            onChange={(value) =>
                                form.setData('start_date', value)
                            }
                        />
                    </Field>
                    {!form.data.is_current && (
                        <Field
                            id="exp-end"
                            label="Selesai"
                            error={form.errors.end_date}
                            required
                        >
                            <MonthYearPicker
                                value={form.data.end_date}
                                onChange={(value) =>
                                    form.setData('end_date', value)
                                }
                            />
                        </Field>
                    )}
                </div>
                <Field
                    id="exp-description"
                    label="Deskripsi"
                    error={form.errors.description}
                >
                    <Textarea
                        rows={5}
                        maxLength={2000}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />
                </Field>
            </EditModal>
            {entry && (
                <ConfirmModal
                    open={confirming}
                    onOpenChange={setConfirming}
                    title="Hapus pengalaman kerja?"
                    message={`"${entry.title} · ${entry.company}" akan dihapus dari profil Anda.`}
                    confirmLabel="Hapus"
                    variant="danger"
                    processing={deleting}
                    onConfirm={() => {
                        setDeleting(true);
                        router.delete(experiences.destroy.url(entry.id), {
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
