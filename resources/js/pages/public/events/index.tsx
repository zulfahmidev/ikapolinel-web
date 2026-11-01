import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CalendarDays, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { EventCard } from '@/components/site/event-card';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { Tabs } from '@/components/site/tabs';
import { TextInput } from '@/components/site/text-input';
import { index as eventsIndex } from '@/routes/events';
import type { EventCardData, Option, Paginated } from '@/types';

type Tab = 'upcoming' | 'past';
type Filters = { community: string; search: string };

type Props = {
    events: Paginated<EventCardData>;
    tab: Tab;
    filters: Filters;
    communities: Option<string>[];
};

function visit(tab: Tab, filters: Filters) {
    const query = Object.fromEntries(
        Object.entries({
            ...filters,
            tab: tab === 'past' ? 'past' : '',
        }).filter(([, value]) => value !== ''),
    );

    router.get(eventsIndex.url(), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

export default function EventsIndex({
    events,
    tab,
    filters,
    communities,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [search, setSearch] = useState(filters.search);
    const filtered = filters.community !== '' || filters.search !== '';

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        visit(tab, { ...filters, search: search.trim() });
    };

    const list =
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
                title={
                    tab === 'past'
                        ? t('events.empty_past')
                        : t('events.empty_upcoming')
                }
                description={
                    filtered
                        ? t('events.empty_filtered')
                        : t('events.empty_description')
                }
            />
        );

    return (
        <>
            <SeoHead
                title={t('events.title')}
                description={t('events.subtitle')}
            />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title={t('events.title')}
                    subtitle={t('events.subtitle')}
                />

                <div className="flex flex-col gap-3 md:flex-row md:items-center">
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
                                placeholder={t('events.search')}
                                aria-label={t('events.search')}
                                className="pl-10"
                            />
                        </div>
                        <Button type="submit" variant="dark">
                            {t('events.search_submit')}
                        </Button>
                    </form>
                    <div className="md:w-64">
                        <Select
                            aria-label={t('events.community')}
                            value={filters.community}
                            placeholder={t('events.all_communities')}
                            options={communities}
                            onChange={(event) =>
                                visit(tab, {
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
                                visit(tab, { community: '', search: '' });
                            }}
                        >
                            <X aria-hidden="true" />
                            {t('events.reset_filters')}
                        </Button>
                    </div>
                )}

                <Tabs
                    value={tab}
                    onValueChange={(value) => visit(value as Tab, filters)}
                    items={[
                        {
                            value: 'upcoming',
                            label: t('events.tabs.upcoming'),
                            content: tab === 'upcoming' ? list : null,
                        },
                        {
                            value: 'past',
                            label: t('events.tabs.past'),
                            content: tab === 'past' ? list : null,
                        },
                    ]}
                />
            </Container>
        </>
    );
}
