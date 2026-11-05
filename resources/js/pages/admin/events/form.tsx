import { Head, useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ExternalLink, Save } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { DateTimePicker } from '@/components/admin/date-time-picker';
import { ImageUpload } from '@/components/admin/image-upload';
import { MultiSelectCombobox } from '@/components/admin/multi-select-combobox';
import { PageHeader } from '@/components/admin/page-header';
import { RichTextEditor } from '@/components/admin/rich-text-editor';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import admin from '@/routes/admin';
import { show as eventShow } from '@/routes/events';
import type { Option } from '@/types';

type LocationType = 'offline' | 'online' | 'hybrid';

type EventData = {
    id: number;
    title: string;
    slug: string;
    description: string;
    starts_at: string;
    ends_at: string;
    location_type: LocationType;
    location_name: string | null;
    location_address: string | null;
    online_url: string | null;
    registration_url: string | null;
    status: 'draft' | 'published';
    community_ids: number[];
    cover_url: string | null;
    is_published: boolean;
};

type Props = {
    event: EventData | null;
    communities: Option[];
    locationTypes: LocationType[];
};

type FormData = {
    title: string;
    slug: string;
    description: string;
    starts_at: string | null;
    ends_at: string | null;
    location_type: LocationType;
    location_name: string;
    location_address: string;
    online_url: string;
    registration_url: string;
    status: 'draft' | 'published';
    community_ids: number[];
    cover: File | null;
    remove_cover: boolean;
};

/** Suggested end for a new start (`YYYY-MM-DDTHH:mm`): two hours later, same day. */
function defaultEnd(start: string | null): string | null {
    if (!start) {
        return null;
    }

    const hour = Math.min(23, Number(start.slice(11, 13)) + 2);

    return `${start.slice(0, 11)}${String(hour).padStart(2, '0')}${start.slice(13)}`;
}

/** Label + control + error, the admin form field layout. */
function FormField({
    id,
    label,
    error,
    help,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    help?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {help && <p className="text-xs text-muted-foreground">{help}</p>}
            <InputError message={error} />
        </div>
    );
}

export default function EventForm({
    event,
    communities,
    locationTypes,
}: Props) {
    const { t } = useLaravelReactI18n();
    const form = useForm<FormData>({
        title: event?.title ?? '',
        slug: event?.slug ?? '',
        description: event?.description ?? '',
        starts_at: event?.starts_at ?? null,
        ends_at: event?.ends_at ?? null,
        location_type: event?.location_type ?? 'offline',
        location_name: event?.location_name ?? '',
        location_address: event?.location_address ?? '',
        online_url: event?.online_url ?? '',
        registration_url: event?.registration_url ?? '',
        status: event?.status ?? 'draft',
        community_ids: event?.community_ids ?? [],
        cover: null,
        remove_cover: false,
    });
    const errors = form.errors as Record<string, string | undefined>;
    const title = event
        ? t('admin.events.edit_title')
        : t('admin.events.create_title');
    const physical = form.data.location_type !== 'online';
    const virtual = form.data.location_type !== 'offline';

    const submit = (submitEvent: FormEvent) => {
        submitEvent.preventDefault();
        const url = event
            ? admin.events.update.url(event.id)
            : admin.events.store.url();

        // Files need multipart POST; updates are spoofed as PUT.
        form.transform((data) => (event ? { ...data, _method: 'put' } : data));
        form.post(url, {
            preserveScroll: true,
            onSuccess: () =>
                form.setData((data) => ({
                    ...data,
                    cover: null,
                    remove_cover: false,
                })),
        });
    };

    const input = (
        key:
            | 'title'
            | 'slug'
            | 'location_name'
            | 'online_url'
            | 'registration_url',
        props: { type?: string; className?: string; help?: string } = {},
    ) => (
        <FormField
            id={key}
            label={t(`admin.events.fields.${key}`)}
            error={errors[key]}
            help={props.help}
        >
            <Input
                id={key}
                type={props.type ?? 'text'}
                inputMode={props.type === 'url' ? 'url' : undefined}
                placeholder={props.type === 'url' ? 'https://' : undefined}
                value={form.data[key]}
                onChange={(change) => form.setData(key, change.target.value)}
                className={props.className ?? 'h-11 md:h-9'}
                aria-invalid={!!errors[key]}
            />
        </FormField>
    );

    return (
        <>
            <Head title={title} />
            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
                <PageHeader
                    title={title}
                    actions={
                        <>
                            {event?.is_published && (
                                <Button
                                    variant="outline"
                                    className="h-11 md:h-9"
                                    asChild
                                >
                                    <a
                                        href={eventShow.url(event.slug)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink />
                                        {t('admin.events.view_public')}
                                    </a>
                                </Button>
                            )}
                            <Button
                                type="submit"
                                className="h-11 md:h-9"
                                disabled={form.processing}
                            >
                                <Save />
                                {t('admin.common.save')}
                            </Button>
                        </>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="py-0">
                            <CardContent className="flex flex-col gap-5 p-4 md:p-6">
                                {input('title', {
                                    className:
                                        'h-11 text-base font-semibold md:h-10',
                                })}
                                {input('slug', {
                                    help: t('admin.events.slug_help'),
                                    className: 'h-11 font-mono text-sm md:h-9',
                                })}
                                <FormField
                                    id="description"
                                    label={t('admin.events.fields.description')}
                                    error={errors.description}
                                >
                                    <RichTextEditor
                                        id="description"
                                        value={form.data.description}
                                        onChange={(html) =>
                                            form.setData('description', html)
                                        }
                                        invalid={!!errors.description}
                                    />
                                </FormField>
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.events.location_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-5">
                                <FormField
                                    id="location_type"
                                    label={t(
                                        'admin.events.fields.location_type',
                                    )}
                                    error={errors.location_type}
                                >
                                    <Select
                                        value={form.data.location_type}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'location_type',
                                                value as LocationType,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="location_type"
                                            className="h-11 w-full md:h-9 md:w-64"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {locationTypes.map((type) => (
                                                <SelectItem
                                                    key={type}
                                                    value={type}
                                                >
                                                    {t(
                                                        `enums.location_type.${type}`,
                                                    )}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                {physical && (
                                    <>
                                        {input('location_name')}
                                        <FormField
                                            id="location_address"
                                            label={t(
                                                'admin.events.fields.location_address',
                                            )}
                                            error={errors.location_address}
                                        >
                                            <Textarea
                                                id="location_address"
                                                rows={3}
                                                value={
                                                    form.data.location_address
                                                }
                                                onChange={(change) =>
                                                    form.setData(
                                                        'location_address',
                                                        change.target.value,
                                                    )
                                                }
                                                aria-invalid={
                                                    !!errors.location_address
                                                }
                                            />
                                        </FormField>
                                    </>
                                )}
                                {virtual &&
                                    input('online_url', { type: 'url' })}
                                {input('registration_url', {
                                    type: 'url',
                                    help: t('admin.events.registration_help'),
                                })}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.events.schedule_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-5">
                                <FormField
                                    id="status"
                                    label={t('admin.events.fields.status')}
                                    error={errors.status}
                                >
                                    <Select
                                        value={form.data.status}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'status',
                                                value as FormData['status'],
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="status"
                                            className="h-11 w-full md:h-9"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="draft">
                                                {t('admin.status.draft')}
                                            </SelectItem>
                                            <SelectItem value="published">
                                                {t('admin.status.published')}
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </FormField>
                                <FormField
                                    id="starts_at"
                                    label={t('admin.events.fields.starts_at')}
                                    error={errors.starts_at}
                                >
                                    <DateTimePicker
                                        id="starts_at"
                                        value={form.data.starts_at}
                                        onChange={(value) =>
                                            form.setData((data) => ({
                                                ...data,
                                                starts_at: value,
                                                ends_at:
                                                    data.ends_at ??
                                                    defaultEnd(value),
                                            }))
                                        }
                                        invalid={!!errors.starts_at}
                                    />
                                </FormField>
                                <FormField
                                    id="ends_at"
                                    label={t('admin.events.fields.ends_at')}
                                    error={errors.ends_at}
                                >
                                    <DateTimePicker
                                        id="ends_at"
                                        value={form.data.ends_at}
                                        onChange={(value) =>
                                            form.setData('ends_at', value)
                                        }
                                        invalid={!!errors.ends_at}
                                    />
                                </FormField>
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    <Label htmlFor="community_ids">
                                        {t('admin.events.communities_card')}
                                    </Label>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 px-5">
                                <MultiSelectCombobox
                                    id="community_ids"
                                    options={communities}
                                    value={form.data.community_ids}
                                    onChange={(value) =>
                                        form.setData('community_ids', value)
                                    }
                                    invalid={!!errors.community_ids}
                                />
                                <p className="text-xs text-muted-foreground">
                                    {t('admin.events.communities_help')}
                                </p>
                                <InputError
                                    message={
                                        errors.community_ids ??
                                        Object.entries(errors).find(([key]) =>
                                            key.startsWith('community_ids.'),
                                        )?.[1]
                                    }
                                />
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    <Label htmlFor="cover">
                                        {t('admin.events.cover_card')}
                                    </Label>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-5">
                                <ImageUpload
                                    id="cover"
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
                                <InputError message={errors.cover} />
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="flex justify-end lg:hidden">
                    <Button
                        type="submit"
                        className="h-11 w-full sm:w-auto"
                        disabled={form.processing}
                    >
                        <Save />
                        {t('admin.common.save')}
                    </Button>
                </div>
            </form>
        </>
    );
}

EventForm.layout = {
    breadcrumbs: [
        { title: 'admin.events.title', href: admin.events.index.url() },
    ],
};
