import { Head, useForm } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ExternalLink, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { ImageUpload } from '@/components/admin/image-upload';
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
import { show as communityShow } from '@/routes/communities';
import type { Option } from '@/types';

type CommunityData = {
    id: number;
    name: string;
    slug: string;
    community_category_id: number | null;
    summary: string;
    content: string;
    contact_email: string | null;
    contact_phone: string | null;
    social_links: Record<string, string>;
    profile_photo_url: string | null;
    cover_url: string | null;
};

type Props = {
    community: CommunityData | null;
    categories: Option[];
    socialNetworks: string[];
};

type FormData = {
    name: string;
    slug: string;
    community_category_id: number | null;
    summary: string;
    content: string;
    contact_email: string;
    contact_phone: string;
    social_links: Record<string, string>;
    profile_photo: File | null;
    remove_profile_photo: boolean;
    cover: File | null;
    remove_cover: boolean;
};

const SUMMARY_MAX = 300;

export default function CommunityForm({
    community,
    categories,
    socialNetworks,
}: Props) {
    const { t } = useLaravelReactI18n();
    const form = useForm<FormData>({
        name: community?.name ?? '',
        slug: community?.slug ?? '',
        community_category_id: community?.community_category_id ?? null,
        summary: community?.summary ?? '',
        content: community?.content ?? '',
        contact_email: community?.contact_email ?? '',
        contact_phone: community?.contact_phone ?? '',
        social_links: Object.fromEntries(
            socialNetworks.map((network) => [
                network,
                community?.social_links[network] ?? '',
            ]),
        ),
        profile_photo: null,
        remove_profile_photo: false,
        cover: null,
        remove_cover: false,
    });
    const errors = form.errors as Record<string, string | undefined>;
    const title = community
        ? t('admin.communities.edit_title')
        : t('admin.communities.create_title');

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = community
            ? admin.communities.update.url(community.id)
            : admin.communities.store.url();

        // Files need multipart POST; updates are spoofed as PUT.
        form.transform((data) =>
            community ? { ...data, _method: 'put' } : data,
        );
        form.post(url, {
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

    const textField = (
        key: 'name' | 'slug' | 'contact_email' | 'contact_phone',
        options: {
            type?: string;
            help?: string;
            className?: string;
            inputMode?: 'email' | 'tel';
        } = {},
    ) => (
        <div className="grid gap-2">
            <Label htmlFor={key}>{t(`admin.communities.fields.${key}`)}</Label>
            <Input
                id={key}
                type={options.type ?? 'text'}
                inputMode={options.inputMode}
                value={form.data[key]}
                onChange={(event) => form.setData(key, event.target.value)}
                className={options.className ?? 'h-11 md:h-9'}
                aria-invalid={!!errors[key]}
            />
            {options.help && (
                <p className="text-xs text-muted-foreground">{options.help}</p>
            )}
            <InputError message={errors[key]} />
        </div>
    );

    return (
        <>
            <Head title={title} />
            <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
                <PageHeader
                    title={title}
                    actions={
                        <>
                            {community && (
                                <Button
                                    variant="outline"
                                    className="h-11 md:h-9"
                                    asChild
                                >
                                    <a
                                        href={communityShow.url(community.slug)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink />
                                        {t('admin.communities.view_public')}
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
                    <Card className="min-w-0 py-0">
                        <CardContent className="flex flex-col gap-5 p-4 md:p-6">
                            {textField('name', {
                                className:
                                    'h-11 text-base font-semibold md:h-10',
                            })}
                            {textField('slug', {
                                help: t('admin.communities.slug_help'),
                                className: 'h-11 font-mono text-sm md:h-9',
                            })}
                            <div className="grid gap-2">
                                <Label htmlFor="community_category_id">
                                    {t('admin.communities.fields.category')}
                                </Label>
                                <Select
                                    value={
                                        form.data.community_category_id
                                            ? String(
                                                  form.data
                                                      .community_category_id,
                                              )
                                            : ''
                                    }
                                    onValueChange={(value) =>
                                        form.setData(
                                            'community_category_id',
                                            Number(value),
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="community_category_id"
                                        className="h-11 w-full md:h-9"
                                        aria-invalid={
                                            !!errors.community_category_id
                                        }
                                    >
                                        <SelectValue
                                            placeholder={t(
                                                'admin.communities.choose_category',
                                            )}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.value}
                                                value={String(category.value)}
                                            >
                                                {category.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={errors.community_category_id}
                                />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Label htmlFor="summary">
                                        {t('admin.communities.fields.summary')}
                                    </Label>
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {form.data.summary.length}/{SUMMARY_MAX}
                                    </span>
                                </div>
                                <Textarea
                                    id="summary"
                                    value={form.data.summary}
                                    maxLength={SUMMARY_MAX}
                                    rows={3}
                                    onChange={(event) =>
                                        form.setData(
                                            'summary',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={!!errors.summary}
                                />
                                <InputError message={errors.summary} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="content">
                                    {t('admin.communities.fields.content')}
                                </Label>
                                <RichTextEditor
                                    id="content"
                                    value={form.data.content}
                                    onChange={(html) =>
                                        form.setData('content', html)
                                    }
                                    invalid={!!errors.content}
                                />
                                <InputError message={errors.content} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.communities.profile_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-5 px-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="profile_photo">
                                        {t(
                                            'admin.communities.fields.profile_photo',
                                        )}
                                    </Label>
                                    <div className="w-40">
                                        <ImageUpload
                                            id="profile_photo"
                                            preset="community_photo"
                                            value={
                                                form.data.remove_profile_photo
                                                    ? null
                                                    : (community?.profile_photo_url ??
                                                      null)
                                            }
                                            onChange={(file) =>
                                                form.setData((data) => ({
                                                    ...data,
                                                    profile_photo: file,
                                                    remove_profile_photo:
                                                        file === null,
                                                }))
                                            }
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {t(
                                            'admin.communities.profile_photo_hint',
                                        )}
                                    </p>
                                    <InputError
                                        message={errors.profile_photo}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="cover">
                                        {t('admin.communities.fields.cover')}
                                    </Label>
                                    <ImageUpload
                                        id="cover"
                                        preset="community_cover"
                                        value={
                                            form.data.remove_cover
                                                ? null
                                                : (community?.cover_url ?? null)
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
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.communities.contact_card')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-5">
                                {textField('contact_email', {
                                    type: 'email',
                                    inputMode: 'email',
                                })}
                                {textField('contact_phone', {
                                    type: 'tel',
                                    inputMode: 'tel',
                                })}
                                {socialNetworks.map((network) => (
                                    <div key={network} className="grid gap-2">
                                        <Label htmlFor={`social-${network}`}>
                                            {t(
                                                `admin.communities.social.${network}`,
                                            )}
                                        </Label>
                                        <Input
                                            id={`social-${network}`}
                                            type="url"
                                            inputMode="url"
                                            placeholder="https://"
                                            value={
                                                form.data.social_links[
                                                    network
                                                ] ?? ''
                                            }
                                            onChange={(event) =>
                                                form.setData('social_links', {
                                                    ...form.data.social_links,
                                                    [network]:
                                                        event.target.value,
                                                })
                                            }
                                            className="h-11 md:h-9"
                                            aria-invalid={
                                                !!errors[
                                                    `social_links.${network}`
                                                ]
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `social_links.${network}`
                                                ]
                                            }
                                        />
                                    </div>
                                ))}
                                <InputError message={errors.social_links} />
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

CommunityForm.layout = {
    breadcrumbs: [
        {
            title: 'admin.communities.title',
            href: admin.communities.index.url(),
        },
    ],
};
