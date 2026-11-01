import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Card } from '@/components/site/card';
import { DateBadge } from '@/components/site/date-badge';
import { useEventSchedule } from '@/components/site/event-card';
import { TextLink } from '@/components/site/text-link';
import { index as eventsIndex, show as eventShow } from '@/routes/events';
import type { EventCardData } from '@/types';

export function UpcomingEventsWidget({ events }: { events: EventCardData[] }) {
    const { t } = useLaravelReactI18n();
    const schedule = useEventSchedule();

    return (
        <Card className="flex flex-col gap-4 p-5">
            <h2 className="font-bold text-ink">
                {t('profile.widgets.events')}
            </h2>
            {events.length > 0 ? (
                <ul className="flex flex-col gap-3">
                    {events.map((event) => (
                        <li key={event.id}>
                            <Link
                                href={eventShow(event.slug)}
                                className="group flex items-start gap-3"
                            >
                                <DateBadge
                                    date={event.starts_at}
                                    className="w-12"
                                />
                                <span className="flex min-w-0 flex-col">
                                    <span className="line-clamp-2 font-semibold text-ink group-hover:underline">
                                        {event.title}
                                    </span>
                                    <span className="text-sm text-body">
                                        {schedule(event)}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-body">
                    {t('profile.widgets.events_empty')}
                </p>
            )}
            <TextLink href={eventsIndex()} className="self-start text-sm">
                {t('profile.widgets.see_all')}
            </TextLink>
        </Card>
    );
}
