import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { MapPin } from 'lucide-react';
import { Avatar } from '@/components/site/avatar';
import { Card } from '@/components/site/card';
import { VerifiedBadge } from '@/components/site/verified-badge';
import { presetSize } from '@/lib/image';
import { cn } from '@/lib/utils';
import { show as alumniShow } from '@/routes/alumni';
import type { AlumniCardData } from '@/types';

/** Directory card: thin cover strip, avatar, name + badge, headline, programme · intake, city. */
export function AlumniCard({
    alumnus,
    className,
}: {
    alumnus: AlumniCardData;
    className?: string;
}) {
    const { t } = useLaravelReactI18n();

    return (
        <Card
            interactive
            className={cn(
                'group relative flex min-w-0 flex-col overflow-hidden has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                className,
            )}
        >
            <div className="h-16 cover-default">
                {alumnus.cover_url && (
                    <img
                        src={alumnus.cover_url}
                        alt=""
                        {...presetSize('profile_cover')}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1.5 px-5 pb-5">
                <Avatar
                    src={alumnus.photo_url}
                    name={alumnus.name}
                    size="lg"
                    className="-mt-8 mb-1 ring-4 ring-background"
                />
                <div className="flex items-center gap-2">
                    <h3 className="min-w-0 truncate text-lg font-bold text-ink">
                        <Link
                            href={alumniShow(alumnus.username)}
                            className="after:absolute after:inset-0 after:content-['']"
                        >
                            {alumnus.name}
                        </Link>
                    </h3>
                    <VerifiedBadge compact />
                </div>
                {alumnus.headline && (
                    <p className="line-clamp-2 text-ink">{alumnus.headline}</p>
                )}
                <p className="text-sm text-body">
                    {t('directory.card.program', {
                        program: alumnus.study_program,
                        year: String(alumnus.entry_year),
                    })}
                </p>
                {alumnus.city && (
                    <p className="flex items-center gap-1.5 text-sm text-body">
                        <MapPin
                            className="size-4 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                        <span className="truncate">{alumnus.city}</span>
                    </p>
                )}
            </div>
        </Card>
    );
}
