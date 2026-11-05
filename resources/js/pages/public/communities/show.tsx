import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    CalendarDays,
    ExternalLink,
    FileText,
    Mail,
    Newspaper,
    Phone,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { EventCard } from '@/components/site/event-card';
import { NewsCard } from '@/components/site/news-card';
import { Pagination } from '@/components/site/pagination';
import { ProseContent } from '@/components/site/prose-content';
import { SearchToolbar } from '@/components/site/search-toolbar';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { Tabs } from '@/components/site/tabs';
import { Tag } from '@/components/site/tag';
import {
    index as communitiesIndex,
    show as communityShow,
} from '@/routes/communities';
import type {
    CommunityCardData,
    EventCardData,
    NewsCardData,
    Option,
    Paginated,
} from '@/types';
import { presetSize } from '@/lib/image';

type Tab = 'profile' | 'news' | 'events';
type EventStatus = '' | 'upcoming' | 'ongoing' | 'past';
type Filters = {
    news: { search: string; category: string };
    events: { search: string; status: EventStatus; location: string };
};

const EVENT_STATUSES: Exclude<EventStatus, ''>[] = [
    'upcoming',
    'ongoing',
    'past',
];

/** Query string for a tab plus both tabs' filters (prefixed, empty values left out). */
function buildQuery(tab: Tab, filters: Filters) {
    return Object.fromEntries(
        Object.entries({
            tab: tab === 'profile' ? '' : tab,
            news_search: filters.news.search,
            news_category: filters.news.category,
            events_search: filters.events.search,
            events_status: filters.events.status,
            events_location: filters.events.location,
        }).filter(([, value]) => value !== ''),
    );
}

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
    /** Without a status filter: upcoming events (soonest first), then past ones (latest first). */
    events: Paginated<EventCardData>;
    /** Unfiltered totals for the tab badges. */
    counts: { news: number; events: number };
    filters: Filters;
    newsCategories: Option[];
    locationTypes: Option[];
};

export default function CommunityShow({
    community,
    tab,
    news,
    events,
    counts,
    filters,
    newsCategories,
    locationTypes,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [activeTab, setActiveTab] = useState<Tab>(tab);
    const [newsSearch, setNewsSearch] = useState(filters.news.search);
    const [eventsSearch, setEventsSearch] = useState(filters.events.search);
    const newsFiltered = Object.values(filters.news).some((v) => v !== '');
    const eventsFiltered = Object.values(filters.events).some((v) => v !== '');

    const visit = (next: Filters) =>
        router.get(
            communityShow.url(community.slug),
            buildQuery(activeTab, next),
            {
                only: ['news', 'events', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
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
            buildQuery(next, filters),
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

    const newsPanel = (
        <div className="flex flex-col gap-6">
            <SearchToolbar
                value={newsSearch}
                onChange={setNewsSearch}
                onSubmit={(value) =>
                    visit({
                        ...filters,
                        news: { ...filters.news, search: value },
                    })
                }
                placeholder={t('news.search')}
                submitLabel={t('news.search_submit')}
                filtersClassName="lg:w-72"
            >
                <Select
                    aria-label={t('news.category')}
                    value={filters.news.category}
                    placeholder={t('news.all_categories')}
                    options={newsCategories}
                    onChange={(event) =>
                        visit({
                            ...filters,
                            news: {
                                ...filters.news,
                                category: event.target.value,
                            },
                        })
                    }
                />
            </SearchToolbar>
            {newsFiltered && (
                <div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setNewsSearch('');
                            visit({
                                ...filters,
                                news: { search: '', category: '' },
                            });
                        }}
                    >
                        <X aria-hidden="true" />
                        {t('news.reset_filters')}
                    </Button>
                </div>
            )}
            {news.data.length > 0 ? (
                <div className="flex flex-col gap-8">
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {news.data.map((item) => (
                            <NewsCard key={item.id} news={item} />
                        ))}
                    </div>
                    <Pagination paginator={news} />
                </div>
            ) : (
                <EmptyState
                    icon={Newspaper}
                    title={
                        newsFiltered
                            ? t('communities.news_empty_filtered')
                            : t('communities.news_empty')
                    }
                />
            )}
        </div>
    );

    const eventsPanel = (
        <div className="flex flex-col gap-6">
            <SearchToolbar
                value={eventsSearch}
                onChange={setEventsSearch}
                onSubmit={(value) =>
                    visit({
                        ...filters,
                        events: { ...filters.events, search: value },
                    })
                }
                placeholder={t('events.search')}
                submitLabel={t('events.search_submit')}
                filtersClassName="grid gap-3 sm:grid-cols-2 lg:w-120"
            >
                <Select
                    aria-label={t('events.status_label')}
                    value={filters.events.status}
                    placeholder={t('events.all_statuses')}
                    options={EVENT_STATUSES.map((status) => ({
                        value: status,
                        label: t(`events.status.${status}`),
                    }))}
                    onChange={(event) =>
                        visit({
                            ...filters,
                            events: {
                                ...filters.events,
                                status: event.target.value as EventStatus,
                            },
                        })
                    }
                />
                <Select
                    aria-label={t('events.location_label')}
                    value={filters.events.location}
                    placeholder={t('events.all_locations')}
                    options={locationTypes}
                    onChange={(event) =>
                        visit({
                            ...filters,
                            events: {
                                ...filters.events,
                                location: event.target.value,
                            },
                        })
                    }
                />
            </SearchToolbar>
            {eventsFiltered && (
                <div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setEventsSearch('');
                            visit({
                                ...filters,
                                events: {
                                    search: '',
                                    status: '',
                                    location: '',
                                },
                            });
                        }}
                    >
                        <X aria-hidden="true" />
                        {t('events.reset_filters')}
                    </Button>
                </div>
            )}
            {events.data.length > 0 ? (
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
                    title={
                        eventsFiltered
                            ? t('communities.events_empty_filtered')
                            : t('communities.events_empty')
                    }
                />
            )}
        </div>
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
                    <div className="aspect-[3/1] overflow-hidden bg-ink md:rounded-b-xl">
                        {community.cover_url && (
                            <img
                                src={community.cover_url}
                                alt=""
                                {...presetSize('community_cover')}
                                fetchPriority="high"
                                decoding="async"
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
                    <div className="flex min-w-0 flex-col items-start gap-2 md:pt-4">
                        {community.category && (
                            <Tag
                                href={communitiesIndex({
                                    query: {
                                        category: community.category.slug,
                                    },
                                })}
                            >
                                {community.category.name}
                            </Tag>
                        )}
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
                            count: counts.news,
                            content: newsPanel,
                        },
                        {
                            value: 'events',
                            label: t('communities.tabs.events'),
                            count: counts.events,
                            content: eventsPanel,
                        },
                    ]}
                />
            </Container>
        </>
    );
}
