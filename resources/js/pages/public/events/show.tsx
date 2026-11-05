import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    ExternalLink,
    MapPin,
    Video,
} from 'lucide-react';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { DateBadge } from '@/components/site/date-badge';
import { useEventSchedule } from '@/components/site/event-card';
import { ProseContent } from '@/components/site/prose-content';
import { SeoHead } from '@/components/site/seo-head';
import { Tag } from '@/components/site/tag';
import { formatDayDate, isSameDay } from '@/lib/utils';
import { show as communityShow } from '@/routes/communities';
import { index as eventsIndex } from '@/routes/events';
import type { EventCardData } from '@/types';
import { presetSize } from '@/lib/image';

type Props = {
    event: EventCardData & {
        description: string;
        communities: { name: string; slug: string }[];
        location_address: string | null;
        online_url: string | null;
        registration_url: string | null;
        share_image_url: string | null;
    };
};

const iconProps = {
    className: 'mt-0.5 size-5 shrink-0 text-body',
    strokeWidth: 1.75,
    'aria-hidden': true,
} as const;

export default function EventShow({ event }: Props) {
    const { t } = useLaravelReactI18n();
    const schedule = useEventSchedule();
    const physical = event.location_type !== 'online';
    const virtual = event.location_type !== 'offline';
    const inProgress =
        !event.has_ended && new Date(event.starts_at) <= new Date();

    return (
        <>
            <SeoHead
                title={event.title}
                description={`${formatDayDate(event.starts_at)} · ${schedule(event)}`}
                image={event.share_image_url}
            />
            <Container className="flex flex-col gap-6 py-8 md:py-12">
                <Link
                    href={eventsIndex()}
                    className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-ink hover:underline"
                >
                    <ArrowLeft
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    {t('events.back')}
                </Link>

                {event.cover_url && (
                    <img
                        src={event.cover_url}
                        alt=""
                        {...presetSize('event_cover')}
                        fetchPriority="high"
                        decoding="async"
                        className="aspect-video w-full rounded-xl object-cover"
                    />
                )}

                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <div className="flex items-start gap-4">
                            <DateBadge date={event.starts_at} />
                            <div className="flex min-w-0 flex-col gap-2">
                                <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink md:text-4xl">
                                    {event.title}
                                </h1>
                                {inProgress && (
                                    <span className="self-start rounded-full bg-success/10 px-3 py-1 text-sm font-semibold text-ink">
                                        {t('events.in_progress')}
                                    </span>
                                )}
                            </div>
                        </div>
                        {event.has_ended && (
                            <Alert variant="info">{t('events.ended')}</Alert>
                        )}
                        <ProseContent html={event.description} />
                        {event.communities.length > 0 && (
                            <div className="flex flex-col gap-3 border-t border-border pt-6">
                                <p className="font-semibold text-ink">
                                    {t('events.from_communities')}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {event.communities.map((community) => (
                                        <Tag
                                            key={community.slug}
                                            href={communityShow(community.slug)}
                                        >
                                            {community.name}
                                        </Tag>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <Card className="flex h-fit flex-col gap-5 p-5 lg:sticky lg:top-24">
                        <div className="flex gap-3">
                            <CalendarDays {...iconProps} />
                            <div>
                                <p className="text-sm text-body">
                                    {t('events.when')}
                                </p>
                                <p className="font-semibold text-ink">
                                    {formatDayDate(event.starts_at)}
                                </p>
                                {!isSameDay(event.starts_at, event.ends_at) && (
                                    <p className="font-semibold text-ink">
                                        – {formatDayDate(event.ends_at)}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Clock {...iconProps} />
                            <p className="font-semibold text-ink">
                                {schedule(event)}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            {physical ? (
                                <MapPin {...iconProps} />
                            ) : (
                                <Video {...iconProps} />
                            )}
                            <div className="flex min-w-0 flex-col gap-1">
                                <p className="text-sm text-body">
                                    {t('events.where')} ·{' '}
                                    {t(
                                        `enums.location_type.${event.location_type}`,
                                    )}
                                </p>
                                {physical && event.location_name && (
                                    <p className="font-semibold text-ink">
                                        {event.location_name}
                                    </p>
                                )}
                                {physical && event.location_address && (
                                    <p className="text-sm whitespace-pre-line text-body">
                                        {event.location_address}
                                    </p>
                                )}
                                {virtual &&
                                    event.online_url &&
                                    !event.has_ended && (
                                        <a
                                            href={event.online_url}
                                            target="_blank"
                                            rel="noopener noreferrer nofollow"
                                            className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline decoration-primary decoration-2 underline-offset-4"
                                        >
                                            {t('events.join_online')}
                                            <ExternalLink
                                                className="size-4"
                                                strokeWidth={1.75}
                                                aria-hidden="true"
                                            />
                                        </a>
                                    )}
                            </div>
                        </div>
                        {event.registration_url && !event.has_ended && (
                            <Button asChild size="lg" className="w-full">
                                <a
                                    href={event.registration_url}
                                    target="_blank"
                                    rel="noopener noreferrer nofollow"
                                >
                                    {t('events.register')}
                                    <ExternalLink aria-hidden="true" />
                                </a>
                            </Button>
                        )}
                    </Card>
                </div>
            </Container>
        </>
    );
}
