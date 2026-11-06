import { Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    ExternalLink,
    Mail,
    Newspaper,
    Phone,
    Plus,
    Tags,
    Users,
    X,
} from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import {
    JoinButton,
    type Membership,
} from '@/components/community/join-button';
import {
    MemberList,
    type MemberData,
} from '@/components/community/member-list';
import {
    PostActions,
    postEditUrl,
    type PostFlags,
} from '@/components/community/post-actions';
import {
    SettingsPanel,
    type ManageData,
    type SettingsSection,
} from '@/components/community/settings-panel';
import {
    StructurePanel,
    type PositionData,
} from '@/components/community/structure-panel';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { EventCard } from '@/components/site/event-card';
import { NewsCard } from '@/components/site/news-card';
import { Pagination } from '@/components/site/pagination';
import { SearchToolbar } from '@/components/site/search-toolbar';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { Tabs } from '@/components/site/tabs';
import {
    index as communitiesIndex,
    show as communityShow,
} from '@/routes/communities';
import communityEvents from '@/routes/communities/events';
import communityNews from '@/routes/communities/news';
import type {
    CommunityCardData,
    EventCardData,
    NewsCardData,
    Option,
    Paginated,
} from '@/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { presetSize } from '@/lib/image';
import { eventStatusLabels, socialNetworkLabels } from '@/lib/labels';

type Tab = 'about' | 'structure' | 'news' | 'events' | 'members' | 'settings';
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
            tab: tab === 'about' ? '' : tab,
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
        cover_url: string | null;
        share_image_url: string | null;
        contact_email: string | null;
        contact_phone: string | null;
        social_links: Record<string, string>;
        join_mode: 'open' | 'approval';
    };
    /** The viewer's own membership row; null for guests and non-members. */
    membership: Membership;
    can: { join: boolean; manage: boolean };
    tab: Tab;
    /** Community admins also get the community's drafts and per-card flags. */
    news: Paginated<NewsCardData & PostFlags>;
    /** Without a status filter: upcoming events (soonest first), then past ones (latest first). */
    events: Paginated<EventCardData & PostFlags>;
    /** Active members this viewer may see (community admins see everyone). */
    members: Paginated<MemberData>;
    /** Board positions as a tree; empty positions are hidden from non-admins. */
    structure: PositionData[];
    /** Settings tab data; null unless the viewer administers this community. */
    manage: ManageData | null;
    /** Open part of the settings tab. */
    settingsSection: SettingsSection;
    /** Unfiltered totals for the tab badges. */
    counts: { news: number; events: number; members: number };
    filters: Filters;
    newsCategories: Option[];
    locationTypes: Option[];
};

export default function CommunityShow({
    community,
    membership,
    can,
    tab,
    news,
    events,
    members,
    structure,
    manage,
    settingsSection,
    counts,
    filters,
    newsCategories,
    locationTypes,
}: Props) {
    const { auth } = usePage().props;
    // From `lg` the about part sits in the left column instead of a tab.
    const isDesktop = !useIsMobile();
    const [activeTab, setActiveTab] = useState<Tab>(tab);
    const shownTab =
        isDesktop && activeTab === 'about' ? 'structure' : activeTab;
    const aside = useStickyAside();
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

    const about = (
        <div className="flex flex-col gap-8">
            <section className="flex min-w-0 flex-col gap-3">
                <h2 className="text-xl font-bold text-ink">
                    Tentang komunitas
                </h2>
                {/* Plain text; line breaks typed by the admin are kept. */}
                <p className="whitespace-pre-line text-body">
                    {community.summary}
                </p>
            </section>
            {hasContact && (
                <Card className="flex h-fit flex-col gap-4 p-5">
                    <h2 className="font-bold text-ink">Kontak</h2>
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
                                        aria-label="Email"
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
                                        aria-label="Telepon"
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
                                    {socialNetworkLabels[network]}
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
            {can.manage && (
                <div>
                    <Button asChild variant="dark">
                        <Link href={communityNews.create.url(community.slug)}>
                            <Plus aria-hidden="true" />
                            Buat berita
                        </Link>
                    </Button>
                </div>
            )}
            <SearchToolbar
                value={newsSearch}
                onChange={setNewsSearch}
                onSubmit={(value) =>
                    visit({
                        ...filters,
                        news: { ...filters.news, search: value },
                    })
                }
                placeholder="Cari judul berita"
                submitLabel="Cari"
                // Narrow right column from `lg`: filters stay below the search.
                className="lg:flex-col lg:items-stretch"
                filtersClassName="lg:w-72"
            >
                <Select
                    aria-label="Kategori"
                    value={filters.news.category}
                    placeholder="Semua kategori"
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
                        Hapus filter
                    </Button>
                </div>
            )}
            {news.data.length > 0 ? (
                <div className="flex flex-col gap-8">
                    <div className="grid gap-6 sm:grid-cols-2">
                        {news.data.map((item) => (
                            <div
                                key={item.id}
                                className="flex min-w-0 flex-col gap-1"
                            >
                                <NewsCard
                                    news={item}
                                    href={
                                        (item.is_draft || item.is_scheduled) &&
                                        item.can_edit
                                            ? postEditUrl(
                                                  'news',
                                                  community.slug,
                                                  item.slug,
                                              )
                                            : undefined
                                    }
                                    className="flex-1"
                                />
                                <PostActions
                                    type="news"
                                    community={community.slug}
                                    slug={item.slug}
                                    title={item.title}
                                    is_draft={item.is_draft}
                                    is_scheduled={item.is_scheduled}
                                    can_edit={item.can_edit}
                                    can_unlink={item.can_unlink}
                                />
                            </div>
                        ))}
                    </div>
                    <Pagination paginator={news} />
                </div>
            ) : (
                <EmptyState
                    icon={Newspaper}
                    title={
                        newsFiltered
                            ? 'Tidak ada berita yang cocok dengan filter atau pencarian Anda'
                            : 'Belum ada berita dari komunitas ini'
                    }
                />
            )}
        </div>
    );

    const eventsPanel = (
        <div className="flex flex-col gap-6">
            {can.manage && (
                <div>
                    <Button asChild variant="dark">
                        <Link href={communityEvents.create.url(community.slug)}>
                            <Plus aria-hidden="true" />
                            Buat acara
                        </Link>
                    </Button>
                </div>
            )}
            <SearchToolbar
                value={eventsSearch}
                onChange={setEventsSearch}
                onSubmit={(value) =>
                    visit({
                        ...filters,
                        events: { ...filters.events, search: value },
                    })
                }
                placeholder="Cari judul acara"
                submitLabel="Cari"
                className="lg:flex-col lg:items-stretch"
                filtersClassName="grid gap-3 sm:grid-cols-2"
            >
                <Select
                    aria-label="Status acara"
                    value={filters.events.status}
                    placeholder="Semua status"
                    options={EVENT_STATUSES.map((status) => ({
                        value: status,
                        label: eventStatusLabels[status],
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
                    aria-label="Tipe lokasi"
                    value={filters.events.location}
                    placeholder="Semua tipe lokasi"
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
                        Hapus filter
                    </Button>
                </div>
            )}
            {events.data.length > 0 ? (
                <div className="flex flex-col gap-8">
                    <div className="grid gap-4 md:grid-cols-2">
                        {events.data.map((item) => (
                            <div
                                key={item.id}
                                className="flex min-w-0 flex-col gap-1"
                            >
                                <EventCard
                                    event={item}
                                    href={
                                        (item.is_draft || item.is_scheduled) &&
                                        item.can_edit
                                            ? postEditUrl(
                                                  'event',
                                                  community.slug,
                                                  item.slug,
                                              )
                                            : undefined
                                    }
                                    className="flex-1"
                                />
                                <PostActions
                                    type="event"
                                    community={community.slug}
                                    slug={item.slug}
                                    title={item.title}
                                    is_draft={item.is_draft}
                                    is_scheduled={item.is_scheduled}
                                    can_edit={item.can_edit}
                                    can_unlink={item.can_unlink}
                                />
                            </div>
                        ))}
                    </div>
                    <Pagination paginator={events} />
                </div>
            ) : (
                <EmptyState
                    icon={CalendarDays}
                    title={
                        eventsFiltered
                            ? 'Tidak ada acara yang cocok dengan filter atau pencarian Anda'
                            : 'Belum ada acara dari komunitas ini'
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
            <Container className="px-0 pb-12 md:px-6 md:pt-6 md:pb-16 lg:grid lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-8">
                {/* Left column from `lg`: sticks below the navbar while the tabs scroll. */}
                <aside
                    ref={aside.ref}
                    style={isDesktop ? { top: aside.top } : undefined}
                    className="flex flex-col gap-8 lg:sticky"
                >
                    <div className="aspect-[3/1] overflow-hidden bg-ink md:rounded-xl">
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
                    {/* Photo inset from the cover edge, details stacked below it. */}
                    <div className="-mt-8 flex flex-col items-start gap-4 px-4 md:px-8 lg:px-6">
                        <Avatar
                            src={community.profile_photo_url}
                            name={community.name}
                            size="xl"
                            className="-mt-12 ring-4 ring-background md:-mt-16 md:size-32 md:text-4xl lg:-mt-12 lg:size-24 lg:text-3xl"
                        />
                        <div className="flex min-w-0 flex-col items-start gap-2">
                            <h1 className="text-3xl leading-tight font-extrabold tracking-tight break-words text-ink md:text-4xl lg:text-3xl">
                                {community.name}
                            </h1>
                            {community.tagline && (
                                <p className="max-w-3xl text-lg text-ink">
                                    {community.tagline}
                                </p>
                            )}
                            {/* Meta line: category (links to the filtered list) · member count. */}
                            <p className="flex flex-wrap items-center gap-x-2 text-body">
                                {community.category && (
                                    <>
                                        <Link
                                            href={communitiesIndex({
                                                query: {
                                                    category:
                                                        community.category.slug,
                                                },
                                            })}
                                            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink hover:underline"
                                        >
                                            <Tags
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            {community.category.name}
                                        </Link>
                                        <span aria-hidden="true">·</span>
                                    </>
                                )}
                                <span className="inline-flex min-h-11 items-center gap-1.5">
                                    <Users
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    {counts.members.toLocaleString('id-ID')}{' '}
                                    anggota
                                </span>
                            </p>
                        </div>
                        {/* Renders nothing when the viewer cannot join, so no empty gap. */}
                        <JoinButton
                            slug={community.slug}
                            joinMode={community.join_mode}
                            membership={membership}
                            canJoin={can.join}
                        />
                    </div>
                    {isDesktop && about}
                </aside>
                <div className="mt-8 min-w-0 px-4 md:px-0 lg:mt-0">
                    <Tabs
                        value={shownTab}
                        onValueChange={changeTab}
                        items={[
                            ...(isDesktop
                                ? []
                                : [
                                      {
                                          value: 'about',
                                          label: 'Tentang',
                                          content: about,
                                      },
                                  ]),
                            {
                                value: 'structure',
                                label: 'Struktur',
                                content: (
                                    <StructurePanel
                                        slug={community.slug}
                                        structure={structure}
                                        canManage={can.manage}
                                    />
                                ),
                            },
                            {
                                value: 'news',
                                label: 'Berita',
                                count: counts.news,
                                content: newsPanel,
                            },
                            {
                                value: 'events',
                                label: 'Acara',
                                count: counts.events,
                                content: eventsPanel,
                            },
                            {
                                value: 'members',
                                label: 'Anggota',
                                count: counts.members,
                                content: (
                                    <MemberList
                                        slug={community.slug}
                                        members={members}
                                        total={counts.members}
                                        canManage={can.manage}
                                        isGuest={auth.user === null}
                                    />
                                ),
                            },
                            ...(manage
                                ? [
                                      {
                                          value: 'settings',
                                          label: 'Pengaturan',
                                          content: (
                                              <SettingsPanel
                                                  slug={community.slug}
                                                  manage={manage}
                                                  section={settingsSection}
                                              />
                                          ),
                                      },
                                  ]
                                : []),
                        ]}
                    />
                </div>
            </Container>
        </>
    );
}

/** Navbar height (64px) plus the 24px gap above the columns. */
const ASIDE_OFFSET = 88;

/**
 * Sticky offset for the left column: below the navbar when it fits the
 * screen; otherwise it scrolls with the page until its bottom is in view
 * and sticks there, so nothing in it is ever out of reach.
 */
function useStickyAside() {
    const ref = useRef<HTMLElement>(null);
    const [top, setTop] = useState(ASIDE_OFFSET);

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }
        const update = () =>
            setTop(
                Math.min(
                    ASIDE_OFFSET,
                    window.innerHeight - element.offsetHeight - 24,
                ),
            );
        update();
        const observer = new ResizeObserver(update);
        observer.observe(element);
        window.addEventListener('resize', update);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', update);
        };
    }, []);

    return { ref, top };
}
