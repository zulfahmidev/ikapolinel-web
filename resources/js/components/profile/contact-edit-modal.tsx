import { Link, useForm } from '@inertiajs/react';
import { EditModal } from '@/components/profile/edit-modal';
import { Alert } from '@/components/site/alert';
import { Field } from '@/components/site/field';
import { TextInput } from '@/components/site/text-input';
import { update as updateSection } from '@/routes/profile/sections';
import { edit as privacyEdit } from '@/routes/settings/privacy';
import type { ProfileData } from '@/types';
import { socialNetworkLabels } from '@/lib/labels';

export const SOCIAL_NETWORKS = [
    'instagram',
    'facebook',
    'x',
    'tiktok',
    'youtube',
    'github',
] as const;

type FormData = {
    phone: string;
    linkedin_url: string;
    website_url: string;
    social_links: Record<string, string>;
};

export function ContactEditModal({
    profile,
    open,
    onOpenChange,
}: {
    profile: ProfileData;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const form = useForm<FormData>({
        phone: profile.phone ?? '',
        linkedin_url: profile.linkedin_url ?? '',
        website_url: profile.website_url ?? '',
        social_links: Object.fromEntries(
            SOCIAL_NETWORKS.map((network) => [
                network,
                profile.social_links[network] ?? '',
            ]),
        ),
    });
    const errors = form.errors as Record<string, string | undefined>;

    return (
        <EditModal
            open={open}
            onOpenChange={onOpenChange}
            title="Edit Kontak & Tautan"
            processing={form.processing}
            onSubmit={() =>
                form.put(updateSection.url('contact'), {
                    preserveScroll: true,
                    onSuccess: () => onOpenChange(false),
                })
            }
            size="lg"
        >
            <Alert variant="info">
                Email dan No. HP hanya terlihat oleh alumni lain bila Anda
                mengizinkannya.{' '}
                <Link
                    href={privacyEdit()}
                    className="font-semibold text-ink underline underline-offset-4"
                >
                    Atur privasi
                </Link>
            </Alert>
            <Field
                id="profile-phone"
                label="No. HP/WhatsApp"
                hint="Dipakai untuk tombol WhatsApp bila Anda mengizinkan No. HP ditampilkan."
                error={errors.phone}
            >
                <TextInput
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.data.phone}
                    onChange={(event) =>
                        form.setData('phone', event.target.value)
                    }
                />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
                {(
                    [
                        ['linkedin_url', 'LinkedIn'],
                        ['website_url', 'Website'],
                    ] as const
                ).map(([key, label]) => (
                    <Field
                        key={key}
                        id={`profile-${key}`}
                        label={label}
                        error={errors[key]}
                    >
                        <TextInput
                            type="url"
                            inputMode="url"
                            placeholder="https://"
                            value={form.data[key]}
                            onChange={(event) =>
                                form.setData(key, event.target.value)
                            }
                        />
                    </Field>
                ))}
                {SOCIAL_NETWORKS.map((network) => (
                    <Field
                        key={network}
                        id={`profile-social-${network}`}
                        label={socialNetworkLabels[network]}
                        error={errors[`social_links.${network}`]}
                    >
                        <TextInput
                            type="url"
                            inputMode="url"
                            placeholder="https://"
                            value={form.data.social_links[network] ?? ''}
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
        </EditModal>
    );
}
