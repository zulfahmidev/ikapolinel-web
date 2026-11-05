import { router } from '@inertiajs/react';
import { Newspaper, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { NewsCard } from '@/components/site/news-card';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { TextInput } from '@/components/site/text-input';
import { index as newsIndex } from '@/routes/news';
import type { NewsCardData, Option, Paginated } from '@/types';

type Filters = {
    category: string;
    search: string;
};

type Props = {
    news: Paginated<NewsCardData>;
    filters: Filters;
    categories: Option<string>[];
};

function visit(filters: Filters) {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ''),
    );

    router.get(newsIndex.url(), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

export default function NewsIndex({ news, filters, categories }: Props) {
    const [search, setSearch] = useState(filters.search);
    const filtered = Object.values(filters).some((value) => value !== '');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        visit({ ...filters, search: search.trim() });
    };

    return (
        <>
            <SeoHead
                title="Berita"
                description="Kabar terbaru dari IKAPNL, kampus, dan komunitas alumni."
            />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title="Berita"
                    subtitle="Kabar terbaru dari IKAPNL, kampus, dan komunitas alumni."
                />

                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <form
                        role="search"
                        onSubmit={submitSearch}
                        className="flex flex-1 gap-2"
                    >
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-body"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <TextInput
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cari judul berita"
                                aria-label="Cari judul berita"
                                className="pl-10"
                            />
                        </div>
                        <Button type="submit" variant="dark">
                            Cari
                        </Button>
                    </form>
                    <div className="lg:w-72 lg:shrink-0">
                        <Select
                            aria-label="Kategori"
                            value={filters.category}
                            placeholder="Semua kategori"
                            options={categories}
                            onChange={(event) =>
                                visit({
                                    ...filters,
                                    category: event.target.value,
                                })
                            }
                        />
                    </div>
                </div>

                {filtered && (
                    <div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearch('');
                                visit({
                                    category: '',
                                    search: '',
                                });
                            }}
                        >
                            <X aria-hidden="true" />
                            Hapus filter
                        </Button>
                    </div>
                )}

                {news.data.length > 0 ? (
                    <>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {news.data.map((item) => (
                                <NewsCard key={item.id} news={item} />
                            ))}
                        </div>
                        <Pagination paginator={news} />
                    </>
                ) : (
                    <EmptyState
                        icon={Newspaper}
                        title="Belum ada berita"
                        description={
                            filtered
                                ? 'Tidak ada berita yang cocok dengan filter atau pencarian Anda.'
                                : 'Berita akan tampil di sini setelah diterbitkan.'
                        }
                    />
                )}
            </Container>
        </>
    );
}
