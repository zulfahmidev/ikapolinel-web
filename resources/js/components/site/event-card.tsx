import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CalendarDays, Clock, MapPin, Video } from 'lucide-react';
import { Card } from '@/components/site/card';
import { presetSize } from '@/lib/image';
import {
    cn,
    formatDate,
    formatDayDate,
    formatTime,
    isSameDay,
} from '@/lib/utils';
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

/** Event teaser: cover, title, date, time, place. The whole card is the link. */
export function EventCard({
    event,
    className,
}: {
    event: EventCardData;
    className?: string;
}) {
    const { t } = useLaravelReactI18n();
    const sameDay = isSameDay(event.starts_at, event.ends_at);
    const date = sameDay
        ? formatDayDate(event.starts_at)
        : t('events.time_range', {
              start: formatDate(event.starts_at),
              end: formatDate(event.ends_at),
          });
    const time = t('events.time_suffix', {
        time: t('events.time_range', {
            start: formatTime(event.starts_at),
            end: formatTime(event.ends_at),
        }),
    });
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
    const details = [
        { icon: CalendarDays, text: date },
        { icon: Clock, text: time },
        { icon: PlaceIcon, text: place },
    ];

    return (
        <Card
            interactive
            className={cn(
                'group relative flex min-w-0 flex-col overflow-hidden has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                event.has_ended && 'bg-surface',
                className,
            )}
        >
            <div
                className={cn(
                    'aspect-video overflow-hidden bg-surface',
                    event.has_ended && 'opacity-70',
                )}
            >
                {event.cover_url ? (
                    <img
                        src={event.cover_url}
                        alt=""
                        {...presetSize('event_cover')}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-body">
                        <CalendarDays
                            className="size-10"
                            strokeWidth={1.5}
                            aria-hidden="true"
                        />
                    </div>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
                <h3 className="line-clamp-2 text-lg leading-snug font-bold text-ink">
                    <Link
                        href={eventShow(event.slug)}
                        className="after:absolute after:inset-0 after:content-['']"
                    >
                        {event.title}
                    </Link>
                </h3>
                <ul className="flex flex-col gap-2 text-sm text-body">
                    {details.map(({ icon: Icon, text }) => (
                        <li key={text} className="flex items-start gap-2">
                            <Icon
                                className="mt-0.5 size-4 shrink-0"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <span className="line-clamp-1">{text}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>
    );
}
