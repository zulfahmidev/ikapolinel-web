import { Link } from '@inertiajs/react';
import { Newspaper } from 'lucide-react';
import { Card } from '@/components/site/card';
import { Tag } from '@/components/site/tag';
import { cn, formatDate } from '@/lib/utils';
import { show as newsShow } from '@/routes/news';
import type { NewsCardData } from '@/types';
import { presetSize } from '@/lib/image';

type NewsCardProps = {
    news: NewsCardData;
    /** Link target; defaults to the public news page. */
    href?: string;
    className?: string;
};

/** News teaser: cover, category, date, title, excerpt. The whole card is the link. */
export function NewsCard({ news, href, className }: NewsCardProps) {
    return (
        <Card
            interactive
            className={cn(
                'group relative flex min-w-0 flex-col overflow-hidden has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                className,
            )}
        >
            <div className="aspect-video overflow-hidden bg-surface">
                {news.cover_url ? (
                    <img
                        src={news.cover_url}
                        alt=""
                        {...presetSize('news_cover')}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-body">
                        <Newspaper
                            className="size-10"
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                    </div>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-body">
                    {news.category && <Tag>{news.category.name}</Tag>}
                    {news.published_at && (
                        <time dateTime={news.published_at}>
                            {formatDate(news.published_at)}
                        </time>
                    )}
                </div>
                <h3 className="line-clamp-2 text-lg leading-snug font-bold text-ink">
                    <Link
                        href={href ?? newsShow(news.slug)}
                        className="after:absolute after:inset-0 after:content-['']"
                    >
                        {news.title}
                    </Link>
                </h3>
                <p className="line-clamp-3 text-body">{news.excerpt}</p>
            </div>
        </Card>
    );
}
