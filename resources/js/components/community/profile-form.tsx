import { useForm } from '@inertiajs/react';
import type { ComponentType, ReactNode } from 'react';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { ImagePicker } from '@/components/site/image-picker';
import { TextInput } from '@/components/site/text-input';
import { Textarea } from '@/components/site/textarea';
import settings from '@/routes/communities/settings';
import { socialNetworkLabels } from '@/lib/labels';

export type CommunityProfileData = {
    tagline: string | null;
    summary: string;
    contact_email: string | null;
    contact_phone: string | null;
    social_links: Record<string, string>;
    profile_photo_url: string | null;
    cover_url: string | null;
};

type FormData = {
    tagline: string;
    summary: string;
    contact_email: string;
    contact_phone: string;
    social_links: Record<string, string>;
    profile_photo: File | null;
    remove_profile_photo: boolean;
    cover: File | null;
    remove_cover: boolean;
};

type Props = {
    slug: string;
    profile: CommunityProfileData;
    socialNetworks: string[];
    wrapper: ComponentType<{
        title: string;
        description?: string;
        children: ReactNode;
    }>;
};

/** Community profile fields a community admin may edit (no name, slug or category). */
export function ProfileForm({
    slug,
    profile,
    socialNetworks,
    wrapper: Section,
}: Props) {
    const form = useForm<FormData>({
        tagline: profile.tagline ?? '',
        summary: profile.summary,
        contact_email: profile.contact_email ?? '',
        contact_phone: profile.contact_phone ?? '',
        social_links: Object.fromEntries(
            socialNetworks.map((network) => [
                network,
                profile.social_links[network] ?? '',
            ]),
        ),
        profile_photo: null,
        remove_profile_photo: false,
        cover: null,
        remove_cover: false,
    });
    const errors = form.errors as Record<string, string | undefined>;

    const submit = () => {
        // Files need multipart POST, spoofed as PUT.
        form.transform((data) => ({ ...data, _method: 'put' }));
        form.post(settings.profile.url(slug), {
            preserveScroll: true,
            onSuccess: () =>
                form.setData((data) => ({
                    ...data,
                    profile_photo: null,
                    remove_profile_photo: false,
                    cover: null,
                    remove_cover: false,
                })),
        });
    };

    return (
        <Section
            title="Profil komunitas"
            description="Nama, slug, dan kategori komunitas hanya dapat diubah oleh admin situs."
        >
            <form
                className="flex flex-col gap-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
            >
                <Field
                    id="community-cover"
                    label="Gambar sampul"
                    hint="Rasio 3:1, JPG/PNG/WebP, maksimal 4 MB."
                    error={errors.cover}
                >
                    <ImagePicker
                        preset="community_cover"
                        value={
                            form.data.remove_cover ? null : profile.cover_url
                        }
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
                    id="community-photo"
                    label="Foto profil"
                    hint="Rasio 1:1, JPG/PNG/WebP, maksimal 2 MB."
                    error={errors.profile_photo}
                >
                    <ImagePicker
                        preset="community_photo"
                        shape="round"
                        className="max-w-48"
                        value={
                            form.data.remove_profile_photo
                                ? null
                                : profile.profile_photo_url
                        }
                        onChange={(file) =>
                            form.setData((data) => ({
                                ...data,
                                profile_photo: file,
                                remove_profile_photo: file === null,
                            }))
                        }
                    />
                </Field>
                <Field
                    id="community-tagline"
                    label="Tagline"
                    hint="Kalimat singkat di bawah nama komunitas. Maksimal 120 karakter."
                    error={errors.tagline}
                >
                    <TextInput
                        maxLength={120}
                        value={form.data.tagline}
                        onChange={(event) =>
                            form.setData('tagline', event.target.value)
                        }
                    />
                </Field>
                <Field
                    id="community-summary"
                    label="Deskripsi"
                    hint={`Tampil di bagian Tentang komunitas. ${form.data.summary.length.toLocaleString('id-ID')}/2.000 karakter.`}
                    error={errors.summary}
                    required
                >
                    <Textarea
                        rows={8}
                        maxLength={2000}
                        value={form.data.summary}
                        onChange={(event) =>
                            form.setData('summary', event.target.value)
                        }
                    />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        id="community-email"
                        label="Email kontak"
                        error={errors.contact_email}
                    >
                        <TextInput
                            type="email"
                            value={form.data.contact_email}
                            onChange={(event) =>
                                form.setData(
                                    'contact_email',
                                    event.target.value,
                                )
                            }
                        />
                    </Field>
                    <Field
                        id="community-phone"
                        label="Telepon kontak"
                        error={errors.contact_phone}
                    >
                        <TextInput
                            type="tel"
                            inputMode="tel"
                            value={form.data.contact_phone}
                            onChange={(event) =>
                                form.setData(
                                    'contact_phone',
                                    event.target.value,
                                )
                            }
                        />
                    </Field>
                    {socialNetworks.map((network) => (
                        <Field
                            key={network}
                            id={`community-social-${network}`}
                            label={socialNetworkLabels[network] ?? network}
                            error={errors[`social_links.${network}`]}
                        >
                            <TextInput
                                type="url"
                                inputMode="url"
                                placeholder="https://"
                                value={form.data.social_links[network]}
                                onChange={(event) =>
                                    form.setData('social_links', {
                                        ...form.data.social_links,
                                        [network]: event.target.value,
                                    })
                                }
                            />
                        </Field>
                    ))}
                </div>
                <div>
                    <Button
                        type="submit"
                        variant="dark"
                        loading={form.processing}
                    >
                        Simpan profil
                    </Button>
                </div>
            </form>
        </Section>
    );
}
