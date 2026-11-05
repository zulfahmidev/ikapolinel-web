import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CalendarDays, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { EventCard } from '@/components/site/event-card';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { SearchToolbar } from '@/components/site/search-toolbar';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { index as eventsIndex } from '@/routes/events';
import type { EventCardData, Option, Paginated } from '@/types';

type Status = 'upcoming' | 'ongoing' | 'past';
type Filters = { status: Status; location: string; search: string };

type Props = {
    events: Paginated<EventCardData>;
    filters: Filters;
    locationTypes: Option[];
};

const STATUSES: Status[] = ['upcoming', 'ongoing', 'past'];

/** `upcoming` is the default status, so it stays out of the URL. */
function visit(filters: Filters) {
    const query = Object.fromEntries(
        Object.entries({
            ...filters,
            status: filters.status === 'upcoming' ? '' : filters.status,
        }).filter(([, value]) => value !== ''),
    );

    router.get(eventsIndex.url(), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

export default function EventsIndex({ events, filters, locationTypes }: Props) {
    const { t } = useLaravelReactI18n();
    const [search, setSearch] = useState(filters.search);
    const filtered =
        filters.status !== 'upcoming' ||
        filters.location !== '' ||
        filters.search !== '';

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

                <SearchToolbar
                    value={search}
                    onChange={setSearch}
                    onSubmit={(value) => visit({ ...filters, search: value })}
                    placeholder={t('events.search')}
                    submitLabel={t('events.search_submit')}
                    filtersClassName="grid gap-3 sm:grid-cols-2 lg:w-120"
                >
                    <Select
                        aria-label={t('events.status_label')}
                        value={filters.status}
                        options={STATUSES.map((status) => ({
                            value: status,
                            label: t(`events.status.${status}`),
                        }))}
                        onChange={(event) =>
                            visit({
                                ...filters,
                                status: event.target.value as Status,
                            })
                        }
                    />
                    <Select
                        aria-label={t('events.location_label')}
                        value={filters.location}
                        placeholder={t('events.all_locations')}
                        options={locationTypes}
                        onChange={(event) =>
                            visit({
                                ...filters,
                                location: event.target.value,
                            })
                        }
                    />
                </SearchToolbar>

                {filtered && (
                    <div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearch('');
                                visit({
                                    status: 'upcoming',
                                    location: '',
                                    search: '',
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
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {events.data.map((item) => (
                                <EventCard key={item.id} event={item} />
                            ))}
                        </div>
                        <Pagination paginator={events} />
                    </div>
                ) : (
                    <EmptyState
                        icon={CalendarDays}
                        title={t(`events.empty_${filters.status}`)}
                        description={
                            filters.location !== '' || filters.search !== ''
                                ? t('events.empty_filtered')
                                : t('events.empty_description')
                        }
                    />
                )}
            </Container>
        </>
    );
}
