import { useForm } from '@inertiajs/react';
import { PostFormShell } from '@/components/community/post-form-shell';
import { Field } from '@/components/site/field';
import { ImagePicker } from '@/components/site/image-picker';
import { RichTextEditor } from '@/components/site/rich-text-editor';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { Textarea } from '@/components/site/textarea';
import { show as communityShow } from '@/routes/communities';
import communityEvents from '@/routes/communities/events';
import uploads from '@/routes/communities/uploads';
import type { Option } from '@/types';

type LocationType = 'offline' | 'online' | 'hybrid';

type Props = {
    community: { name: string; slug: string };
    event: {
        slug: string;
        title: string;
        description: string;
        starts_at: string;
        ends_at: string;
        location_type: LocationType;
        location_name: string | null;
        location_address: string | null;
        online_url: string | null;
        registration_url: string | null;
        status: 'draft' | 'published';
        cover_url: string | null;
    } | null;
    locationTypes: Option<string>[];
};

const STATUSES = [
    { value: 'published', label: 'Terbit' },
    { value: 'draft', label: 'Draf' },
];

/** Create or edit an event made by a community admin. */
export default function CommunityEventForm({
    community,
    event,
    locationTypes,
}: Props) {
    const form = useForm({
        title: event?.title ?? '',
        description: event?.description ?? '',
        starts_at: event?.starts_at ?? '',
        ends_at: event?.ends_at ?? '',
        location_type: event?.location_type ?? ('offline' as LocationType),
        location_name: event?.location_name ?? '',
        location_address: event?.location_address ?? '',
        online_url: event?.online_url ?? '',
        registration_url: event?.registration_url ?? '',
        status: event?.status ?? 'published',
        cover: null as File | null,
        remove_cover: false,
    });
    const backHref = communityShow.url(community.slug, {
        query: { tab: 'events' },
    });
    const physical = form.data.location_type !== 'online';
    const virtual = form.data.location_type !== 'offline';

    const submit = () => {
        if (event) {
            // Files need multipart POST, spoofed as PUT.
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(communityEvents.update.url([community.slug, event.slug]));
        } else {
            form.post(communityEvents.store.url(community.slug));
        }
    };

    return (
        <PostFormShell
            title={event ? 'Sunting acara' : 'Buat acara'}
            community={community}
            backHref={backHref}
            processing={form.processing}
            submitLabel={event ? 'Simpan perubahan' : 'Simpan acara'}
            onSubmit={submit}
            aside={
                <>
                    <Field
                        id="event-status"
                        label="Status"
                        error={form.errors.status}
                        required
                    >
                        <Select
                            options={STATUSES}
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData(
                                    'status',
                                    e.target.value as 'draft' | 'published',
                                )
                            }
                        />
                    </Field>
                    <Field
                        id="event-starts-at"
                        label="Mulai"
                        hint="Waktu dalam WIB."
                        error={form.errors.starts_at}
                        required
                    >
                        <TextInput
                            type="datetime-local"
                            value={form.data.starts_at}
                            onChange={(e) =>
                                form.setData('starts_at', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="event-ends-at"
                        label="Selesai"
                        error={form.errors.ends_at}
                        required
                    >
                        <TextInput
                            type="datetime-local"
                            value={form.data.ends_at}
                            onChange={(e) =>
                                form.setData('ends_at', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="event-cover"
                        label="Gambar sampul"
                        hint="Rasio 16:9, JPG/PNG/WebP, maksimal 4 MB."
                        error={form.errors.cover}
                    >
                        <ImagePicker
                            preset="event_cover"
                            value={
                                form.data.remove_cover
                                    ? null
                                    : (event?.cover_url ?? null)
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
                </>
            }
        >
            <Field
                id="event-title"
                label="Judul"
                error={form.errors.title}
                required
            >
                <TextInput
                    value={form.data.title}
                    maxLength={255}
                    onChange={(e) => form.setData('title', e.target.value)}
                />
            </Field>
            <Field
                id="event-description"
                label="Deskripsi"
                error={form.errors.description}
                required
            >
                <RichTextEditor
                    value={form.data.description}
                    onChange={(html) => form.setData('description', html)}
                    uploadUrl={uploads.images.url(community.slug)}
                />
            </Field>
            <Field
                id="event-location-type"
                label="Tipe lokasi"
                error={form.errors.location_type}
                required
            >
                <Select
                    options={locationTypes}
                    value={form.data.location_type}
                    onChange={(e) =>
                        form.setData(
                            'location_type',
                            e.target.value as LocationType,
                        )
                    }
                />
            </Field>
            {physical && (
                <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                        id="event-location-name"
                        label="Nama tempat"
                        error={form.errors.location_name}
                    >
                        <TextInput
                            value={form.data.location_name}
                            onChange={(e) =>
                                form.setData('location_name', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="event-location-address"
                        label="Alamat"
                        error={form.errors.location_address}
                        className="sm:col-span-2"
                    >
                        <Textarea
                            rows={2}
                            value={form.data.location_address}
                            onChange={(e) =>
                                form.setData('location_address', e.target.value)
                            }
                        />
                    </Field>
                </div>
            )}
            {virtual && (
                <Field
                    id="event-online-url"
                    label="Tautan acara daring"
                    error={form.errors.online_url}
                >
                    <TextInput
                        type="url"
                        inputMode="url"
                        placeholder="https://"
                        value={form.data.online_url}
                        onChange={(e) =>
                            form.setData('online_url', e.target.value)
                        }
                    />
                </Field>
            )}
            <Field
                id="event-registration-url"
                label="Tautan pendaftaran"
                hint="Opsional."
                error={form.errors.registration_url}
            >
                <TextInput
                    type="url"
                    inputMode="url"
                    placeholder="https://"
                    value={form.data.registration_url}
                    onChange={(e) =>
                        form.setData('registration_url', e.target.value)
                    }
                />
            </Field>
        </PostFormShell>
    );
}
