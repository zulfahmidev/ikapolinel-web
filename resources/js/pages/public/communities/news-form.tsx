import { useForm } from '@inertiajs/react';
import { PostFormShell } from '@/components/community/post-form-shell';
import { Field } from '@/components/site/field';
import { ImagePicker } from '@/components/site/image-picker';
import { RichTextEditor } from '@/components/site/rich-text-editor';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { Textarea } from '@/components/site/textarea';
import { show as communityShow } from '@/routes/communities';
import communityNews from '@/routes/communities/news';
import uploads from '@/routes/communities/uploads';
import type { Option } from '@/types';

type Props = {
    community: { name: string; slug: string };
    news: {
        slug: string;
        title: string;
        excerpt: string;
        content: string;
        status: 'draft' | 'published';
        published_at: string | null;
        news_category_id: number | null;
        cover_url: string | null;
    } | null;
    categories: Option[];
};

const STATUSES = [
    { value: 'published', label: 'Terbit' },
    { value: 'draft', label: 'Draf' },
];

/** Create or edit news written by a community admin. */
export default function CommunityNewsForm({
    community,
    news,
    categories,
}: Props) {
    const form = useForm({
        title: news?.title ?? '',
        excerpt: news?.excerpt ?? '',
        content: news?.content ?? '',
        status: news?.status ?? 'published',
        published_at: news?.published_at ?? '',
        news_category_id: news?.news_category_id
            ? String(news.news_category_id)
            : '',
        cover: null as File | null,
        remove_cover: false,
    });
    const backHref = communityShow.url(community.slug, {
        query: { tab: 'news' },
    });

    const submit = () => {
        if (news) {
            // Files need multipart POST, spoofed as PUT.
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(communityNews.update.url([community.slug, news.slug]));
        } else {
            form.post(communityNews.store.url(community.slug));
        }
    };

    return (
        <PostFormShell
            title={news ? 'Sunting berita' : 'Buat berita'}
            community={community}
            backHref={backHref}
            processing={form.processing}
            submitLabel={news ? 'Simpan perubahan' : 'Simpan berita'}
            onSubmit={submit}
            aside={
                <>
                    <Field
                        id="news-status"
                        label="Status"
                        error={form.errors.status}
                        required
                    >
                        <Select
                            options={STATUSES}
                            value={form.data.status}
                            onChange={(event) =>
                                form.setData(
                                    'status',
                                    event.target.value as 'draft' | 'published',
                                )
                            }
                        />
                    </Field>
                    <Field
                        id="news-published-at"
                        label="Tanggal terbit"
                        hint="Kosongkan untuk terbit sekarang. Waktu dalam WIB."
                        error={form.errors.published_at}
                    >
                        <TextInput
                            type="datetime-local"
                            value={form.data.published_at}
                            onChange={(event) =>
                                form.setData('published_at', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        id="news-category"
                        label="Kategori"
                        error={form.errors.news_category_id}
                    >
                        <Select
                            options={categories}
                            placeholder="Tanpa kategori"
                            value={form.data.news_category_id}
                            onChange={(event) =>
                                form.setData(
                                    'news_category_id',
                                    event.target.value,
                                )
                            }
                        />
                    </Field>
                    <Field
                        id="news-cover"
                        label="Gambar sampul"
                        hint="Rasio 16:9, JPG/PNG/WebP, maksimal 4 MB."
                        error={form.errors.cover}
                    >
                        <ImagePicker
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
                    </Field>
                </>
            }
        >
            <Field
                id="news-title"
                label="Judul"
                error={form.errors.title}
                required
            >
                <TextInput
                    value={form.data.title}
                    maxLength={255}
                    onChange={(event) =>
                        form.setData('title', event.target.value)
                    }
                />
            </Field>
            <Field
                id="news-excerpt"
                label="Ringkasan"
                hint="Maksimal 300 karakter."
                error={form.errors.excerpt}
                required
            >
                <Textarea
                    rows={3}
                    maxLength={300}
                    value={form.data.excerpt}
                    onChange={(event) =>
                        form.setData('excerpt', event.target.value)
                    }
                />
            </Field>
            <Field
                id="news-content"
                label="Konten"
                error={form.errors.content}
                required
            >
                <RichTextEditor
                    value={form.data.content}
                    onChange={(html) => form.setData('content', html)}
                    uploadUrl={uploads.images.url(community.slug)}
                />
            </Field>
        </PostFormShell>
    );
}
