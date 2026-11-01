import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    CalendarDays,
    ExternalLink,
    FileText,
    Mail,
    Newspaper,
    Phone,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { EventCard } from '@/components/site/event-card';
import { NewsCard } from '@/components/site/news-card';
import { Pagination } from '@/components/site/pagination';
import { ProseContent } from '@/components/site/prose-content';
import { SeoHead } from '@/components/site/seo-head';
import { Tabs } from '@/components/site/tabs';
import { show as communityShow } from '@/routes/communities';
import type {
    CommunityCardData,
    EventCardData,
    NewsCardData,
    Paginated,
} from '@/types';

type Tab = 'profile' | 'news' | 'events';

type Props = {
    community: CommunityCardData & {
        content: string;
        cover_url: string | null;
        share_image_url: string | null;
        contact_email: string | null;
        contact_phone: string | null;
        social_links: Record<string, string>;
    };
    tab: Tab;
    news: Paginated<NewsCardData>;
    /** Upcoming events (soonest first), then past ones (latest first). */
    events: Paginated<EventCardData>;
};

export default function CommunityShow({ community, tab, news, events }: Props) {
    const { t } = useLaravelReactI18n();
    const [activeTab, setActiveTab] = useState<Tab>(tab);
    const socialLinks = Object.entries(community.social_links);
    const hasContact =
        community.contact_email ||
        community.contact_phone ||
        socialLinks.length > 0;

    const changeTab = (value: string) => {
        const next = value as Tab;
        setActiveTab(next);
        router.get(
            communityShow.url(community.slug),
            next === 'profile' ? {} : { tab: next },
            {
                only: ['tab'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const profile = (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            {community.content ? (
                <ProseContent html={community.content} />
            ) : (
                <EmptyState
                    icon={FileText}
                    title={t('communities.profile_empty')}
                />
            )}
            {hasContact && (
                <Card className="flex h-fit flex-col gap-4 p-5">
                    <h2 className="font-bold text-ink">
                        {t('communities.contact')}
                    </h2>
                    <ul className="flex flex-col gap-1">
                        {community.contact_email && (
                            <li>
                                <a
                                    href={`mailto:${community.contact_email}`}
                                    className="flex min-h-11 items-center gap-3 break-all text-ink hover:underline"
                                >
                                    <Mail
                                        className="size-5 shrink-0 text-body"
                                        strokeWidth={1.75}
                                        aria-label={t('communities.email')}
                                    />
                                    {community.contact_email}
                                </a>
                            </li>
                        )}
                        {community.contact_phone && (
                            <li>
                                <a
                                    href={`tel:${community.contact_phone.replace(/[^\d+]/g, '')}`}
                                    className="flex min-h-11 items-center gap-3 text-ink hover:underline"
                                >
                                    <Phone
                                        className="size-5 shrink-0 text-body"
                                        strokeWidth={1.75}
                                        aria-label={t('communities.phone')}
                                    />
                                    {community.contact_phone}
                                </a>
                            </li>
                        )}
                        {socialLinks.map(([network, url]) => (
                            <li key={network}>
                                <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer nofollow"
                                    className="flex min-h-11 items-center gap-3 text-ink hover:underline"
                                >
                                    <ExternalLink
                                        className="size-5 shrink-0 text-body"
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                    {t(
                                        `communities.social_networks.${network}`,
                                    )}
                                </a>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}
        </div>
    );

    const newsPanel =
        news.data.length > 0 ? (
            <div className="flex flex-col gap-8">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {news.data.map((item) => (
                        <NewsCard key={item.id} news={item} />
                    ))}
                </div>
                <Pagination paginator={news} />
            </div>
        ) : (
            <EmptyState icon={Newspaper} title={t('communities.news_empty')} />
        );

    const eventsPanel =
        events.data.length > 0 ? (
            <div className="flex flex-col gap-8">
                <div className="grid gap-4 md:grid-cols-2">
                    {events.data.map((item) => (
                        <EventCard key={item.id} event={item} />
                    ))}
                </div>
                <Pagination paginator={events} />
            </div>
        ) : (
            <EmptyState
                icon={CalendarDays}
                title={t('communities.events_empty')}
            />
        );

    return (
        <>
            <SeoHead
                title={community.name}
                description={community.summary}
                image={community.share_image_url}
            />
            <div className="bg-surface">
                <Container className="px-0 md:px-6 lg:px-8">
                    <div className="aspect-[2/1] overflow-hidden bg-ink sm:aspect-[3/1] md:rounded-b-xl">
                        {community.cover_url && (
                            <img
                                src={community.cover_url}
                                alt=""
                                className="size-full object-cover"
                            />
                        )}
                    </div>
                </Container>
            </div>
            <Container className="flex flex-col gap-8 pb-12 md:pb-16">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
                    <Avatar
                        src={community.profile_photo_url}
                        name={community.name}
                        size="xl"
                        className="-mt-12 ring-4 ring-background md:-mt-16 md:size-32 md:text-4xl"
                    />
                    <div className="flex min-w-0 flex-col gap-2 md:pt-4">
                        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink md:text-4xl">
                            {community.name}
                        </h1>
                        <p className="max-w-3xl text-body">
                            {community.summary}
                        </p>
                    </div>
                </div>
                <Tabs
                    value={activeTab}
                    onValueChange={changeTab}
                    items={[
                        {
                            value: 'profile',
                            label: t('communities.tabs.profile'),
                            content: profile,
                        },
                        {
                            value: 'news',
                            label: t('communities.tabs.news'),
                            count: news.total,
                            content: newsPanel,
                        },
                        {
                            value: 'events',
                            label: t('communities.tabs.events'),
                            count: events.total,
                            content: eventsPanel,
                        },
                    ]}
                />
            </Container>
        </>
    );
}
