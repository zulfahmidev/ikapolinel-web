import { useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { EditModal } from '@/components/profile/edit-modal';
import { Field } from '@/components/site/field';
import { TagInput } from '@/components/site/tag-input';
import { update as updateSection } from '@/routes/profile/sections';

export const MAX_SKILLS = 20;

export function SkillsEditModal({
    skills,
    open,
    onOpenChange,
}: {
    skills: string[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useLaravelReactI18n();
    const form = useForm<{ skills: string[] }>({ skills });
    const errors = form.errors as Record<string, string | undefined>;

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title={t('profile.skills.edit_title')}
            processing={form.processing}
            onSubmit={() =>
                form.put(updateSection.url('skills'), {
                    preserveScroll: true,
                    onSuccess: () => onOpenChange(false),
                })
            }
        >
            <Field
                id="profile-skills"
                label={t('profile.fields.skills')}
                hint={t('profile.skills.hint', { max: String(MAX_SKILLS) })}
                error={
                    errors.skills ??
                    Object.entries(errors).find(([key]) =>
                        key.startsWith('skills.'),
                    )?.[1]
                }
            >
                <TagInput
                    value={form.data.skills}
                    onChange={(value) => form.setData('skills', value)}
                    max={MAX_SKILLS}
                    placeholder={t('profile.skills.placeholder')}
                />
            </Field>
        </EditModal>
    );
}
