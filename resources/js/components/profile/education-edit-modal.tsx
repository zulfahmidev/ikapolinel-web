import { router, useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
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
    const { t } = useLaravelReactI18n();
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
                title={
                    entry
                        ? t('profile.education.edit_title')
                        : t('profile.education.add_title')
                }
                processing={form.processing}
                onSubmit={submit}
                extraAction={
                    entry && (
                        <Button
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => setConfirming(true)}
                        >
                            {t('profile.education.delete')}
                        </Button>
                    )
                }
            >
                <Field
                    id="edu-institution"
                    label={t('profile.education.fields.institution')}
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
                        label={t('profile.education.fields.degree')}
                        hint={t('profile.education.degree_hint')}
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
                        label={t('profile.education.fields.field_of_study')}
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
                        label={t('profile.education.fields.start_year')}
                        error={form.errors.start_year}
                    >
                        <Select
                            value={form.data.start_year}
                            placeholder={t('profile.pnl.choose_year')}
                            options={years}
                            onChange={(event) =>
                                form.setData('start_year', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="edu-end"
                        label={t('profile.education.fields.end_year')}
                        hint={t('profile.education.end_year_hint')}
                        error={form.errors.end_year}
                    >
                        <Select
                            value={form.data.end_year}
                            placeholder={t('profile.pnl.choose_year')}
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
                    title={t('profile.education.delete_title')}
                    message={t('profile.delete_message', {
                        item: entry.institution,
                    })}
                    confirmLabel={t('profile.education.delete')}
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
