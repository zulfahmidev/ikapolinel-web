import { useForm } from '@inertiajs/react';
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
    const form = useForm<{ skills: string[] }>({ skills });
    const errors = form.errors as Record<string, string | undefined>;

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title="Edit Keahlian"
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
                label="Keahlian"
                hint={`Tekan Enter atau koma untuk menambah. Maksimal ${String(MAX_SKILLS)} keahlian.`}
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
                    placeholder="Mis. AutoCAD, Laravel, Manajemen Proyek"
                />
            </Field>
        </EditModal>
    );
}
