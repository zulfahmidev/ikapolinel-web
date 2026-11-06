import { Head, useForm } from '@inertiajs/react';
import { ExternalLink, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { DateTimePicker } from '@/components/admin/date-time-picker';
import { ImageUpload } from '@/components/admin/image-upload';
import { MultiSelectCombobox } from '@/components/admin/multi-select-combobox';
import { PageHeader } from '@/components/admin/page-header';
import { RichTextEditor } from '@/components/rich-text-editor';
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
import { show as newsShow } from '@/routes/news';
import type { Option } from '@/types';

type NewsData = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    status: 'draft' | 'published';
    published_at: string | null;
    news_category_id: number | null;
    community_ids: number[];
    cover_url: string | null;
    is_live: boolean;
};

type Props = {
    news: NewsData | null;
    categories: Option[];
    communities: Option[];
};

type FormData = {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    status: 'draft' | 'published';
    published_at: string | null;
    news_category_id: number | null;
    community_ids: number[];
    cover: File | null;
    remove_cover: boolean;
};

const NONE = 'none';
const EXCERPT_MAX = 300;

export default function NewsForm({ news, categories, communities }: Props) {
    const form = useForm<FormData>({
        title: news?.title ?? '',
        slug: news?.slug ?? '',
        excerpt: news?.excerpt ?? '',
        content: news?.content ?? '',
        status: news?.status ?? 'draft',
        published_at: news?.published_at ?? null,
        news_category_id: news?.news_category_id ?? null,
        community_ids: news?.community_ids ?? [],
        cover: null,
        remove_cover: false,
    });
    const title = news ? 'Ubah Berita' : 'Tambah Berita';

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = news
            ? admin.news.update.url(news.id)
            : admin.news.store.url();

        // Files need multipart POST; updates are spoofed as PUT.
        form.transform((data) => (news ? { ...data, _method: 'put' } : data));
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

    return (
        <>
            <Head title={title} />
            <form
                id="news-form"
                onSubmit={submit}
                className="flex flex-col gap-6"
                noValidate
            >
                <PageHeader
                    title={title}
                    actions={
                        <>
                            {news?.is_live && (
                                <Button
                                    variant="outline"
                                    className="h-11 md:h-9"
                                    asChild
                                >
                                    <a
                                        href={newsShow.url(news.slug)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <ExternalLink />
                                        Lihat di situs
                                    </a>
                                </Button>
                            )}
                            <Button
                                type="submit"
                                className="h-11 md:h-9"
                                disabled={form.processing}
                            >
                                <Save />
                                Simpan
                            </Button>
                        </>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <Card className="min-w-0 py-0">
                        <CardContent className="flex flex-col gap-5 p-4 md:p-6">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Judul</Label>
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 text-base font-semibold md:h-10"
                                    aria-invalid={!!form.errors.title}
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="slug">Slug</Label>
                                <Input
                                    id="slug"
                                    value={form.data.slug}
                                    onChange={(event) =>
                                        form.setData('slug', event.target.value)
                                    }
                                    className="h-11 font-mono text-sm md:h-9"
                                    aria-invalid={!!form.errors.slug}
                                    aria-describedby="slug-help"
                                />
                                <p
                                    id="slug-help"
                                    className="text-xs text-muted-foreground"
                                >
                                    Bagian URL berita. Kosongkan untuk dibuat
                                    otomatis dari judul; tidak berubah saat
                                    judul diganti.
                                </p>
                                <InputError message={form.errors.slug} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <Label htmlFor="excerpt">Ringkasan</Label>
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {form.data.excerpt.length}/{EXCERPT_MAX}
                                    </span>
                                </div>
                                <Textarea
                                    id="excerpt"
                                    value={form.data.excerpt}
                                    maxLength={EXCERPT_MAX}
                                    rows={3}
                                    onChange={(event) =>
                                        form.setData(
                                            'excerpt',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={!!form.errors.excerpt}
                                    required
                                />
                                <InputError message={form.errors.excerpt} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="content">Konten</Label>
                                <RichTextEditor
                                    uploadUrl={admin.uploads.images.store.url()}
                                    id="content"
                                    value={form.data.content}
                                    onChange={(html) =>
                                        form.setData('content', html)
                                    }
                                    invalid={!!form.errors.content}
                                />
                                <InputError message={form.errors.content} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex min-w-0 flex-col gap-6">
                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>Pengaturan</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 px-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="status">Status</Label>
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
                                                Draf
                                            </SelectItem>
                                            <SelectItem value="published">
                                                Terbit
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={form.errors.status} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="published_at">
                                        Tanggal terbit
                                    </Label>
                                    <DateTimePicker
                                        id="published_at"
                                        value={form.data.published_at}
                                        onChange={(value) =>
                                            form.setData('published_at', value)
                                        }
                                        invalid={!!form.errors.published_at}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Kosongkan untuk memakai waktu saat
                                        diterbitkan. Tanggal di masa depan
                                        membuat berita terjadwal.
                                    </p>
                                    <InputError
                                        message={form.errors.published_at}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="news_category_id">
                                        Kategori
                                    </Label>
                                    <Select
                                        value={
                                            form.data.news_category_id
                                                ? String(
                                                      form.data
                                                          .news_category_id,
                                                  )
                                                : NONE
                                        }
                                        onValueChange={(value) =>
                                            form.setData(
                                                'news_category_id',
                                                value === NONE
                                                    ? null
                                                    : Number(value),
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="news_category_id"
                                            className="h-11 w-full md:h-9"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={NONE}>
                                                Tanpa kategori
                                            </SelectItem>
                                            {categories.map((category) => (
                                                <SelectItem
                                                    key={category.value}
                                                    value={String(
                                                        category.value,
                                                    )}
                                                >
                                                    {category.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.news_category_id}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    <Label htmlFor="community_ids">
                                        Komunitas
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
                                    invalid={!!form.errors.community_ids}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Berita juga tampil di halaman setiap
                                    komunitas yang dipilih. Boleh dikosongkan.
                                </p>
                                <InputError
                                    message={
                                        form.errors.community_ids ??
                                        Object.entries(form.errors).find(
                                            ([key]) =>
                                                key.startsWith(
                                                    'community_ids.',
                                                ),
                                        )?.[1]
                                    }
                                />
                            </CardContent>
                        </Card>

                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    <Label htmlFor="cover">Gambar sampul</Label>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-5">
                                <ImageUpload
                                    id="cover"
                                    preset="news_cover"
                                    value={
                                        form.data.remove_cover
                                            ? null
                                            : (news?.cover_url ?? null)
                                    }
                                    onChange={(file) =>
                                        form.setData((data) => ({
                                            ...data,
                                            cover: file,
                                            remove_cover: file === null,
                                        }))
                                    }
                                />
                                <InputError message={form.errors.cover} />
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
                        Simpan
                    </Button>
                </div>
            </form>
        </>
    );
}

NewsForm.layout = {
    breadcrumbs: [{ title: 'Berita', href: admin.news.index.url() }],
};
