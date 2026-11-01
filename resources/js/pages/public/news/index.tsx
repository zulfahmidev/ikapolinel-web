import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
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
    community: string;
    search: string;
};

type Props = {
    news: Paginated<NewsCardData>;
    filters: Filters;
    categories: Option<string>[];
    communities: Option<string>[];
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

export default function NewsIndex({
    news,
    filters,
    categories,
    communities,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [search, setSearch] = useState(filters.search);
    const filtered = Object.values(filters).some((value) => value !== '');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        visit({ ...filters, search: search.trim() });
    };

    return (
        <>
            <SeoHead title={t('news.title')} description={t('news.subtitle')} />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title={t('news.title')}
                    subtitle={t('news.subtitle')}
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
                                placeholder={t('news.search')}
                                aria-label={t('news.search')}
                                className="pl-10"
                            />
                        </div>
                        <Button type="submit" variant="dark">
                            {t('news.search_submit')}
                        </Button>
                    </form>
                    <div className="grid gap-3 sm:grid-cols-2 lg:w-auto lg:min-w-120">
                        <Select
                            aria-label={t('news.category')}
                            value={filters.category}
                            placeholder={t('news.all_categories')}
                            options={categories}
                            onChange={(event) =>
                                visit({
                                    ...filters,
                                    category: event.target.value,
                                })
                            }
                        />
                        <Select
                            aria-label={t('news.community')}
                            value={filters.community}
                            placeholder={t('news.all_communities')}
                            options={communities}
                            onChange={(event) =>
                                visit({
                                    ...filters,
                                    community: event.target.value,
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
                                    community: '',
                                    search: '',
                                });
                            }}
                        >
                            <X aria-hidden="true" />
                            {t('news.reset_filters')}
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
                        title={t('news.empty_title')}
                        description={
                            filtered
                                ? t('news.empty_filtered')
                                : t('news.empty_description')
                        }
                    />
                )}
            </Container>
        </>
    );
}
