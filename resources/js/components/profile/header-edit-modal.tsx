import { useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { EditModal } from '@/components/profile/edit-modal';
import { Field } from '@/components/site/field';
import { ImagePicker } from '@/components/site/image-picker';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { update as updateSection } from '@/routes/profile/sections';
import type { ProfileData } from '@/types';

type FormData = {
    name: string;
    headline: string;
    city: string;
    province: string;
    gender: string;
    birth_date: string;
    photo: File | null;
    remove_photo: boolean;
    cover: File | null;
    remove_cover: boolean;
};

export function HeaderEditModal({
    profile,
    open,
    onOpenChange,
}: {
    profile: ProfileData;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useLaravelReactI18n();
    const form = useForm<FormData>({
        name: profile.name,
        headline: profile.headline ?? '',
        city: profile.city ?? '',
        province: profile.province ?? '',
        gender: profile.gender ?? '',
        birth_date: profile.birth_date ?? '',
        photo: null,
        remove_photo: false,
        cover: null,
        remove_cover: false,
    });

    const submit = () => {
        // Files need multipart POST, spoofed as PUT.
        form.transform((data) => ({ ...data, _method: 'put' }));
        form.post(updateSection.url('header'), {
            preserveScroll: true,
            onSuccess: () => {
                form.setData((data) => ({
                    ...data,
                    photo: null,
                    remove_photo: false,
                    cover: null,
                    remove_cover: false,
                }));
                onOpenChange(false);
            },
        });
    };

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title={t('profile.header.edit_title')}
            processing={form.processing}
            onSubmit={submit}
            size="lg"
        >
            <Field
                id="profile-cover"
                label={t('profile.fields.cover')}
                hint={t('profile.header.cover_hint')}
                error={form.errors.cover}
            >
                <ImagePicker
                    preset="profile_cover"
                    value={form.data.remove_cover ? null : profile.cover_url}
                    onChange={(file) =>
                        form.setData((data) => ({
                            ...data,
                            cover: file,
                            remove_cover: file === null,
                        }))
                    }
                />
            </Field>
            <Field
                id="profile-photo"
                label={t('profile.fields.photo')}
                hint={t('profile.header.photo_hint')}
                error={form.errors.photo}
            >
                <ImagePicker
                    preset="profile_photo"
                    shape="round"
                    className="max-w-48"
                    value={form.data.remove_photo ? null : profile.photo_url}
                    onChange={(file) =>
                        form.setData((data) => ({
                            ...data,
                            photo: file,
                            remove_photo: file === null,
                        }))
                    }
                />
            </Field>
            <Field
                id="profile-name"
                label={t('profile.fields.name')}
                error={form.errors.name}
                required
            >
                <TextInput
                    value={form.data.name}
                    onChange={(event) =>
                        form.setData('name', event.target.value)
                    }
                    autoComplete="name"
                />
            </Field>
            <Field
                id="profile-headline"
                label={t('profile.fields.headline')}
                hint={t('profile.header.headline_hint')}
                error={form.errors.headline}
            >
                <TextInput
                    value={form.data.headline}
                    maxLength={150}
                    onChange={(event) =>
                        form.setData('headline', event.target.value)
                    }
                />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
                <Field
                    id="profile-city"
                    label={t('profile.fields.city')}
                    error={form.errors.city}
                >
                    <TextInput
                        value={form.data.city}
                        onChange={(event) =>
                            form.setData('city', event.target.value)
                        }
                        autoComplete="address-level2"
                    />
                </Field>
                <Field
                    id="profile-province"
                    label={t('profile.fields.province')}
                    error={form.errors.province}
                >
                    <TextInput
                        value={form.data.province}
                        onChange={(event) =>
                            form.setData('province', event.target.value)
                        }
                        autoComplete="address-level1"
                    />
                </Field>
                <Field
                    id="profile-gender"
                    label={t('profile.fields.gender')}
                    hint={t('profile.private_hint')}
                    error={form.errors.gender}
                >
                    <Select
                        value={form.data.gender}
                        placeholder={t('profile.header.gender_none')}
                        options={['male', 'female'].map((value) => ({
                            value,
                            label: t(`enums.gender.${value}`),
                        }))}
                        onChange={(event) =>
                            form.setData('gender', event.target.value)
                        }
                    />
                </Field>
                <Field
                    id="profile-birth-date"
                    label={t('profile.fields.birth_date')}
                    hint={t('profile.private_hint')}
                    error={form.errors.birth_date}
                >
                    <TextInput
                        type="date"
                        value={form.data.birth_date}
                        onChange={(event) =>
                            form.setData('birth_date', event.target.value)
                        }
                        autoComplete="bday"
                    />
                </Field>
            </div>
        </EditModal>
    );
}
