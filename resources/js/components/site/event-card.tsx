import { Link } from '@inertiajs/react';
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
import { locationTypeLabels } from '@/lib/labels';

/** "Sab, 12 Des 2026 09.00 – 12.00 WIB" style schedule line. */
export function useEventSchedule() {
    return (event: Pick<EventCardData, 'starts_at' | 'ends_at'>) =>
        isSameDay(event.starts_at, event.ends_at)
            ? `${formatTime(event.starts_at)} – ${formatTime(event.ends_at)} WIB`
            : `${formatDate(event.starts_at)} ${formatTime(event.starts_at)} – ${formatDate(event.ends_at)} ${formatTime(event.ends_at)}`;
}

/** Event teaser: cover, title, date, time, place. The whole card is the link. */
export function EventCard({
    event,
    href,
    className,
}: {
    event: EventCardData;
    /** Link target; defaults to the public event page. */
    href?: string;
    className?: string;
}) {
    const sameDay = isSameDay(event.starts_at, event.ends_at);
    const date = sameDay
        ? formatDayDate(event.starts_at)
        : `${formatDate(event.starts_at)} – ${formatDate(event.ends_at)}`;
    const time = `${formatTime(event.starts_at)} – ${formatTime(event.ends_at)} WIB`;
    const place =
        event.location_type === 'online'
            ? 'Daring'
            : [
                  event.location_name,
                  event.location_type === 'hybrid' ? 'Daring' : null,
              ]
                  .filter(Boolean)
                  .join(' · ') || locationTypeLabels[event.location_type];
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
                        href={href ?? eventShow(event.slug)}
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
