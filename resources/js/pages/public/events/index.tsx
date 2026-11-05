import { router } from '@inertiajs/react';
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
import { eventStatusLabels } from '@/lib/labels';

type Status = 'upcoming' | 'ongoing' | 'past';
type Filters = { status: Status; location: string; search: string };

type Props = {
    events: Paginated<EventCardData>;
    filters: Filters;
    locationTypes: Option[];
};

const STATUSES: Status[] = ['upcoming', 'ongoing', 'past'];

const emptyTitles: Record<Status, string> = {
    upcoming: 'Belum ada acara yang akan datang',
    ongoing: 'Tidak ada acara yang sedang berlangsung',
    past: 'Belum ada acara yang sudah lewat',
};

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
    const [search, setSearch] = useState(filters.search);
    const filtered =
        filters.status !== 'upcoming' ||
        filters.location !== '' ||
        filters.search !== '';

    return (
        <>
            <SeoHead
                title="Acara"
                description="Agenda kegiatan alumni dan komunitas IKAPNL."
            />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title="Acara"
                    subtitle="Agenda kegiatan alumni dan komunitas IKAPNL."
                />

                <SearchToolbar
                    value={search}
                    onChange={setSearch}
                    onSubmit={(value) => visit({ ...filters, search: value })}
                    placeholder="Cari judul acara"
                    submitLabel="Cari"
                    filtersClassName="grid gap-3 sm:grid-cols-2 lg:w-120"
                >
                    <Select
                        aria-label="Status acara"
                        value={filters.status}
                        options={STATUSES.map((status) => ({
                            value: status,
                            label: eventStatusLabels[status],
                        }))}
                        onChange={(event) =>
                            visit({
                                ...filters,
                                status: event.target.value as Status,
                            })
                        }
                    />
                    <Select
                        aria-label="Tipe lokasi"
                        value={filters.location}
                        placeholder="Semua tipe lokasi"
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
                            Hapus filter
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
                        title={emptyTitles[filters.status]}
                        description={
                            filters.location !== '' || filters.search !== ''
                                ? 'Tidak ada acara yang cocok dengan filter atau pencarian Anda.'
                                : 'Acara akan tampil di sini setelah diumumkan.'
                        }
                    />
                )}
            </Container>
        </>
    );
}
