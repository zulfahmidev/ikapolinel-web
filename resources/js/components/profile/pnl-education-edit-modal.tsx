import { useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useEffect, useState } from 'react';
import { EditModal } from '@/components/profile/edit-modal';
import { Field } from '@/components/site/field';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { index as studyProgramsIndex } from '@/routes/api/study-programs';
import { update as updateSection } from '@/routes/profile/sections';
import type { Option, PnlEducationData } from '@/types';

type StudyProgramOption = { id: number; name: string; level: string };

type FormData = {
    major_id: string;
    study_program_id: string;
    entry_year: string;
    graduation_year: string;
    nim: string;
};

const thisYear = new Date().getFullYear();
const years = Array.from({ length: thisYear - 1980 + 1 }, (_, index) => {
    const year = String(thisYear - index);

    return { value: year, label: year };
});

export function PnlEducationEditModal({
    education,
    nim,
    majors,
    open,
    onOpenChange,
}: {
    education: PnlEducationData | null;
    nim: string | null | undefined;
    majors: Option[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useLaravelReactI18n();
    const form = useForm<FormData>({
        major_id: education ? String(education.major_id) : '',
        study_program_id: education ? String(education.study_program_id) : '',
        entry_year: education ? String(education.entry_year) : '',
        graduation_year: education ? String(education.graduation_year) : '',
        nim: nim ?? '',
    });
    const [programs, setPrograms] = useState<StudyProgramOption[]>([]);
    const majorId = form.data.major_id;

    // Active study programs of the chosen major; the saved (maybe inactive)
    // program stays selectable so old alumni keep their programme.
    useEffect(() => {
        if (!open || majorId === '') {
            return;
        }

        const controller = new AbortController();
        fetch(studyProgramsIndex.url({ query: { major_id: majorId } }), {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
            signal: controller.signal,
        })
            .then(
                (response) => response.json() as Promise<StudyProgramOption[]>,
            )
            .then(setPrograms)
            .catch(() => undefined);

        return () => controller.abort();
    }, [open, majorId]);

    const programOptions = [
        ...(education &&
        String(education.major_id) === majorId &&
        !programs.some((p) => p.id === education.study_program_id)
            ? [
                  {
                      value: String(education.study_program_id),
                      label: `${education.study_program} (${t(`enums.study_level.${education.level}`)})`,
                  },
              ]
            : []),
        ...programs.map((program) => ({
            value: String(program.id),
            label: `${program.name} (${t(`enums.study_level.${program.level}`)})`,
        })),
    ];

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title={t('profile.pnl.edit_title')}
            description={t('profile.pnl.edit_description')}
            processing={form.processing}
            onSubmit={() =>
                form.put(updateSection.url('pnl-education'), {
                    preserveScroll: true,
                    onSuccess: () => onOpenChange(false),
                })
            }
        >
            <Field
                id="pnl-major"
                label={t('profile.fields.major_id')}
                error={form.errors.major_id}
                required
            >
                <Select
                    value={form.data.major_id}
                    placeholder={t('profile.pnl.choose_major')}
                    options={majors.map((major) => ({
                        value: String(major.value),
                        label: major.label,
                    }))}
                    onChange={(event) =>
                        form.setData((data) => ({
                            ...data,
                            major_id: event.target.value,
                            study_program_id: '',
                        }))
                    }
                />
            </Field>
            <Field
                id="pnl-study-program"
                label={t('profile.fields.study_program_id')}
                error={form.errors.study_program_id}
                required
            >
                <Select
                    value={form.data.study_program_id}
                    placeholder={t('profile.pnl.choose_study_program')}
                    options={programOptions}
                    disabled={majorId === ''}
                    onChange={(event) =>
                        form.setData('study_program_id', event.target.value)
                    }
                />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
                <Field
                    id="pnl-entry-year"
                    label={t('profile.fields.entry_year')}
                    error={form.errors.entry_year}
                    required
                >
                    <Select
                        value={form.data.entry_year}
                        placeholder={t('profile.pnl.choose_year')}
                        options={years}
                        onChange={(event) =>
                            form.setData('entry_year', event.target.value)
                        }
                    />
                </Field>
                <Field
                    id="pnl-graduation-year"
                    label={t('profile.fields.graduation_year')}
                    error={form.errors.graduation_year}
                    required
                >
                    <Select
                        value={form.data.graduation_year}
                        placeholder={t('profile.pnl.choose_year')}
                        options={years}
                        onChange={(event) =>
                            form.setData('graduation_year', event.target.value)
                        }
                    />
                </Field>
            </div>
            <Field
                id="pnl-nim"
                label={t('profile.fields.nim')}
                hint={t('profile.pnl.nim_hint')}
                error={form.errors.nim}
            >
                <TextInput
                    value={form.data.nim}
                    maxLength={30}
                    onChange={(event) =>
                        form.setData('nim', event.target.value)
                    }
                />
            </Field>
        </EditModal>
    );
}
