import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Clock, MapPin, Video } from 'lucide-react';
import { Card } from '@/components/site/card';
import { DateBadge } from '@/components/site/date-badge';
import { cn, formatDate, formatTime, isSameDay } from '@/lib/utils';
import { show as eventShow } from '@/routes/events';
import type { EventCardData } from '@/types';

/** "Sab, 12 Des 2026 09.00 – 12.00 WIB" style schedule line. */
export function useEventSchedule() {
    const { t } = useLaravelReactI18n();

    return (event: Pick<EventCardData, 'starts_at' | 'ends_at'>) =>
        isSameDay(event.starts_at, event.ends_at)
            ? t('events.time_suffix', {
                  time: t('events.time_range', {
                      start: formatTime(event.starts_at),
                      end: formatTime(event.ends_at),
                  }),
              })
            : t('events.time_range', {
                  start: `${formatDate(event.starts_at)} ${formatTime(event.starts_at)}`,
                  end: `${formatDate(event.ends_at)} ${formatTime(event.ends_at)}`,
              });
}

/** Event teaser: date box, title, time, place, community labels. The whole card is the link. */
export function EventCard({
    event,
    className,
}: {
    event: EventCardData;
    className?: string;
}) {
    const { t } = useLaravelReactI18n();
    const schedule = useEventSchedule();
    const place =
        event.location_type === 'online'
            ? t('events.online')
            : [
                  event.location_name,
                  event.location_type === 'hybrid' ? t('events.online') : null,
              ]
                  .filter(Boolean)
                  .join(' · ') ||
              t(`enums.location_type.${event.location_type}`);
    const PlaceIcon = event.location_type === 'online' ? Video : MapPin;

    return (
        <Card
            interactive
            className={cn(
                'group relative flex min-w-0 gap-4 p-5 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                event.has_ended && 'bg-surface',
                className,
            )}
        >
            <DateBadge
                date={event.starts_at}
                className={cn('self-start', event.has_ended && 'opacity-70')}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h3 className="line-clamp-2 text-lg leading-snug font-bold text-ink">
                    <Link
                        href={eventShow(event.slug)}
                        className="after:absolute after:inset-0 after:content-['']"
                    >
                        {event.title}
                    </Link>
                </h3>
                <p className="flex items-start gap-2 text-sm text-body">
                    <Clock
                        className="mt-0.5 size-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <span>{schedule(event)}</span>
                </p>
                <p className="flex items-start gap-2 text-sm text-body">
                    <PlaceIcon
                        className="mt-0.5 size-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <span className="line-clamp-1">{place}</span>
                </p>
                {event.communities.length > 0 && (
                    <p className="line-clamp-1 text-sm font-medium text-ink">
                        {event.communities
                            .map((community) => community.name)
                            .join(' · ')}
                    </p>
                )}
            </div>
        </Card>
    );
}
