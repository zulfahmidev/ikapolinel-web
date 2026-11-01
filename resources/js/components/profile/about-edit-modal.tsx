import { useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { EditModal } from '@/components/profile/edit-modal';
import { Field } from '@/components/site/field';
import { Textarea } from '@/components/site/textarea';
import { update as updateSection } from '@/routes/profile/sections';

const MAX = 2000;

export function AboutEditModal({
    about,
    open,
    onOpenChange,
}: {
    about: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useLaravelReactI18n();
    const form = useForm({ about: about ?? '' });

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title={t('profile.about.edit_title')}
            processing={form.processing}
            onSubmit={() =>
                form.put(updateSection.url('about'), {
                    preserveScroll: true,
                    onSuccess: () => onOpenChange(false),
                })
            }
            size="lg"
        >
            <Field
                id="profile-about"
                label={t('profile.fields.about')}
                hint={t('profile.about.counter', {
                    count: String(form.data.about.length),
                    max: String(MAX),
                })}
                error={form.errors.about}
            >
                <Textarea
                    rows={10}
                    maxLength={MAX}
                    value={form.data.about}
                    placeholder={t('profile.about.placeholder')}
                    onChange={(event) =>
                        form.setData('about', event.target.value)
                    }
                />
            </Field>
        </EditModal>
    );
}
