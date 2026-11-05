import { useForm } from '@inertiajs/react';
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
    const form = useForm({ about: about ?? '' });

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title="Edit Tentang"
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
                label="Tentang"
                hint={`${String(form.data.about.length)}/${String(MAX)} karakter`}
                error={form.errors.about}
            >
                <Textarea
                    rows={10}
                    maxLength={MAX}
                    value={form.data.about}
                    placeholder="Pengalaman, minat, dan hal yang sedang Anda kerjakan."
                    onChange={(event) =>
                        form.setData('about', event.target.value)
                    }
                />
            </Field>
        </EditModal>
    );
}
