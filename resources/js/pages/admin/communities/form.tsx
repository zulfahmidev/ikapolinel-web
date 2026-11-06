import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Save } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    CommunityMembersCard,
    type CommunityMemberRow,
} from '@/components/admin/community-members-card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import admin from '@/routes/admin';
import { show as communityShow } from '@/routes/communities';
import type { Option } from '@/types';
import { socialNetworkLabels } from '@/lib/labels';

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
    /** Edit only: active members (admins first) and the member name filter. */
    members?: CommunityMemberRow[];
    membersSearch?: string;
    membersTotal?: number;
    membersLimit?: number;
    /** Open tab, from `?tab=` (members only when editing). */
    tab?: Tab;
};

type Tab = 'profile' | 'contact' | 'members';

/** Fields on the "Kontak & media sosial" tab, for error routing. */
const isContactField = (key: string) =>
    key === 'contact_email' ||
    key === 'contact_phone' ||
    key.startsWith('social_links');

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

const textFieldLabels = {
    name: 'Nama komunitas',
    slug: 'Slug',
    contact_email: 'Email kontak',
    contact_phone: 'Telepon kontak',
};

const socialLabels: Record<string, string> = {
    ...socialNetworkLabels,
    x: 'X (Twitter)',
};

export default function CommunityForm({
    community,
    categories,
    socialNetworks,
    members,
    membersSearch,
    membersTotal,
    membersLimit,
    tab = 'profile',
}: Props) {
    const [activeTab, setActiveTab] = useState<Tab>(tab);
    // Keep the tab in the URL so reloads and the member search stay on it.
    const changeTab = (value: string) => {
        const next: Tab =
            value === 'members' || value === 'contact' ? value : 'profile';
        setActiveTab(next);
        if (community) {
            router.get(
                admin.communities.edit.url(community.id),
                next === 'profile' ? {} : { tab: next },
                {
                    only: ['tab'],
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }
    };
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
    const title = community ? 'Ubah Komunitas' : 'Tambah Komunitas';

    const errorKeys = Object.keys(form.errors);
    const contactHasErrors = errorKeys.some(isContactField);
    const profileHasErrors = errorKeys.some((key) => !isContactField(key));

    const submit = (event?: FormEvent) => {
        event?.preventDefault();
        const url = community
            ? admin.communities.update.url(community.id)
            : admin.communities.store.url();

        // Files need multipart POST; updates are spoofed as PUT.
        form.transform((data) =>
            community ? { ...data, _method: 'put' } : data,
        );
        form.post(url, {
            preserveScroll: true,
            // Show the tab holding the first invalid field.
            onError: (formErrors) => {
                const keys = Object.keys(formErrors);
                if (keys.length > 0 && keys.every(isContactField)) {
                    setActiveTab('contact');
                } else if (keys.length > 0) {
                    setActiveTab('profile');
                }
            },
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
        key: keyof typeof textFieldLabels,
        options: {
            type?: string;
            help?: string;
            className?: string;
            inputMode?: 'email' | 'tel';
        } = {},
    ) => (
        <div className="grid gap-2">
            <Label htmlFor={key}>{textFieldLabels[key]}</Label>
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

    const mobileSave = (
        <div className="flex justify-end lg:hidden">
            <Button
                type="submit"
                className="h-11 w-full sm:w-auto"
                disabled={form.processing}
            >
                <Save />
                Simpan
            </Button>
        </div>
    );

    const profileForm = (
        <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <Card className="min-w-0 py-0">
                    <CardContent className="flex flex-col gap-5 p-4 md:p-6">
                        {textField('name', {
                            className: 'h-11 text-base font-semibold md:h-10',
                        })}
                        {textField('slug', {
                            help: 'Bagian URL komunitas. Kosongkan untuk dibuat otomatis dari nama.',
                            className: 'h-11 font-mono text-sm md:h-9',
                        })}
                        <div className="grid gap-2">
                            <Label htmlFor="community_category_id">
                                Kategori
                            </Label>
                            <Select
                                value={
                                    form.data.community_category_id
                                        ? String(
                                              form.data.community_category_id,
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
                                    <SelectValue placeholder="Pilih kategori" />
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
                                    Deskripsi singkat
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
                                    form.setData('summary', event.target.value)
                                }
                                aria-invalid={!!errors.summary}
                            />
                            <InputError message={errors.summary} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="content">Konten profil</Label>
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
                            <CardTitle>Foto & sampul</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5 px-5">
                            <div className="grid gap-2">
                                <Label htmlFor="profile_photo">
                                    Foto profil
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
                                    Rasio 1:1, JPG/PNG/WebP, maksimal 2 MB.
                                </p>
                                <InputError message={errors.profile_photo} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="cover">Gambar sampul</Label>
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
                </div>
            </div>

            {mobileSave}
        </form>
    );

    const contactForm = (
        <form
            onSubmit={submit}
            className="flex max-w-2xl flex-col gap-6"
            noValidate
        >
            <Card className="gap-4 py-5">
                <CardHeader className="px-5">
                    <CardTitle>Kontak & media sosial</CardTitle>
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
                                {socialLabels[network]}
                            </Label>
                            <Input
                                id={`social-${network}`}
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
                                className="h-11 md:h-9"
                                aria-invalid={
                                    !!errors[`social_links.${network}`]
                                }
                            />
                            <InputError
                                message={errors[`social_links.${network}`]}
                            />
                        </div>
                    ))}
                    <InputError message={errors.social_links} />
                </CardContent>
            </Card>
            {mobileSave}
        </form>
    );

    const errorDot = (
        <span
            className="size-2 rounded-full bg-destructive"
            aria-label="Ada isian yang perlu diperbaiki"
        />
    );

    return (
        <>
            <Head title={title} />
            <div className="flex flex-col gap-6">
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
                                        Lihat di situs
                                    </a>
                                </Button>
                            )}
                            {activeTab !== 'members' && (
                                <Button
                                    type="button"
                                    onClick={() => submit()}
                                    className="h-11 md:h-9"
                                    disabled={form.processing}
                                >
                                    <Save />
                                    Simpan
                                </Button>
                            )}
                        </>
                    }
                />
                <Tabs value={activeTab} onValueChange={changeTab}>
                    <TabsList>
                        <TabsTrigger value="profile">
                            Profil
                            {profileHasErrors && errorDot}
                        </TabsTrigger>
                        <TabsTrigger value="contact">
                            Kontak & media sosial
                            {contactHasErrors && errorDot}
                        </TabsTrigger>
                        {community && members && (
                            <TabsTrigger value="members">
                                Anggota
                                <span className="text-muted-foreground">
                                    (
                                    {(
                                        membersTotal ?? members.length
                                    ).toLocaleString('id-ID')}
                                    )
                                </span>
                            </TabsTrigger>
                        )}
                    </TabsList>
                    <TabsContent value="profile">{profileForm}</TabsContent>
                    <TabsContent value="contact">{contactForm}</TabsContent>
                    {community && members && (
                        <TabsContent value="members">
                            <div className="max-w-2xl">
                                <CommunityMembersCard
                                    communityId={community.id}
                                    members={members}
                                    search={membersSearch ?? ''}
                                    total={membersTotal ?? members.length}
                                    limit={membersLimit ?? members.length}
                                />
                            </div>
                        </TabsContent>
                    )}
                </Tabs>
            </div>
        </>
    );
}

CommunityForm.layout = {
    breadcrumbs: [
        {
            title: 'Komunitas',
            href: admin.communities.index.url(),
        },
    ],
};
