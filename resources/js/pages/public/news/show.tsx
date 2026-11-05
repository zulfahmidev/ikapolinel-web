import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ArrowLeft } from 'lucide-react';
import { Container } from '@/components/site/container';
import { NewsCard } from '@/components/site/news-card';
import { ProseContent } from '@/components/site/prose-content';
import { SectionHeading } from '@/components/site/section-heading';
import { SeoHead } from '@/components/site/seo-head';
import { Tag } from '@/components/site/tag';
import { formatDate } from '@/lib/utils';
import { show as communityShow } from '@/routes/communities';
import { index as newsIndex } from '@/routes/news';
import type { NewsCardData } from '@/types';
import { presetSize } from '@/lib/image';

type Props = {
    news: NewsCardData & {
        content: string;
        communities: { name: string; slug: string }[];
        share_image_url: string | null;
    };
    related: NewsCardData[];
};

export default function NewsShow({ news, related }: Props) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <SeoHead
                title={news.title}
                description={news.excerpt}
                image={news.share_image_url}
            />
            <article>
                <Container className="flex max-w-3xl flex-col gap-6 pt-8 md:pt-12">
                    <Link
                        href={newsIndex()}
                        className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-ink hover:underline"
                    >
                        <ArrowLeft
                            className="size-5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                        {t('news.back')}
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-body">
                        {news.category && (
                            <Tag
                                href={newsIndex({
                                    query: { category: news.category.slug },
                                })}
                            >
                                {news.category.name}
                            </Tag>
                        )}
                        {news.published_at && (
                            <time dateTime={news.published_at}>
                                {t('news.published_on', {
                                    date: formatDate(news.published_at),
                                })}
                            </time>
                        )}
                    </div>
                    <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink md:text-4xl">
                        {news.title}
                    </h1>
                    <p className="text-lg text-body">{news.excerpt}</p>
                </Container>

                {news.cover_url && (
                    <Container className="mt-8 max-w-5xl">
                        <img
                            src={news.cover_url}
                            alt=""
                            {...presetSize('news_cover')}
                            fetchPriority="high"
                            decoding="async"
                            className="aspect-video w-full rounded-xl object-cover"
                        />
                    </Container>
                )}

                <Container className="flex max-w-3xl flex-col gap-8 py-8 md:py-12">
                    <ProseContent html={news.content} />

                    {news.communities.length > 0 && (
                        <div className="flex flex-col gap-3 border-t border-border pt-6">
                            <p className="font-semibold text-ink">
                                {t('news.from_communities')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {news.communities.map((community) => (
                                    <Tag
                                        key={community.slug}
                                        href={communityShow(community.slug)}
                                    >
                                        {community.name}
                                    </Tag>
                                ))}
                            </div>
                        </div>
                    )}
                </Container>
            </article>

            {related.length > 0 && (
                <section className="bg-surface py-12 md:py-16">
                    <Container className="flex flex-col gap-8">
                        <SectionHeading title={t('news.related')} />
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <NewsCard key={item.id} news={item} />
                            ))}
                        </div>
                    </Container>
                </section>
            )}
        </>
    );
}
