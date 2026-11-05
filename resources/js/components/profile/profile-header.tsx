import { useLaravelReactI18n } from 'laravel-react-i18n';
import { GraduationCap, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Card } from '@/components/site/card';
import { VerifiedBadge } from '@/components/site/verified-badge';
import type { ProfileData } from '@/types';
import { presetSize } from '@/lib/image';

/** Cover (4:1), round photo overlapping it, name, badge, headline, place, PNL study line. */
export function ProfileHeader({
    profile,
    actions,
}: {
    profile: ProfileData;
    /** Buttons on the right: "Edit" for the owner, contact buttons for others. */
    actions?: ReactNode;
}) {
    const { t } = useLaravelReactI18n();
    const place = [profile.city, profile.province].filter(Boolean).join(', ');
    const pnl = profile.pnl_education;

    return (
        <Card className="overflow-hidden">
            <div className="aspect-[4/1] cover-default">
                {profile.cover_url && (
                    <img
                        src={profile.cover_url}
                        alt=""
                        {...presetSize('profile_cover')}
                        fetchPriority="high"
                        decoding="async"
                        className="size-full object-cover"
                    />
                )}
            </div>
            <div className="flex flex-col gap-4 px-5 pb-5 md:px-6 md:pb-6">
                <div className="flex items-end justify-between gap-3">
                    <Avatar
                        src={profile.photo_url}
                        name={profile.name}
                        size="xl"
                        alt={profile.name}
                        className="-mt-12 ring-4 ring-background md:-mt-16 md:size-32 md:text-4xl"
                    />
                    {actions && (
                        <div className="flex flex-wrap justify-end gap-2">
                            {actions}
                        </div>
                    )}
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-ink md:text-3xl">
                            {profile.name}
                        </h1>
                        {profile.is_verified_alumni && <VerifiedBadge />}
                    </div>
                    {profile.headline && (
                        <p className="text-lg text-ink">{profile.headline}</p>
                    )}
                    <div className="flex flex-col gap-1 text-sm text-body sm:flex-row sm:flex-wrap sm:gap-x-4">
                        {place && (
                            <span className="flex items-center gap-1.5">
                                <MapPin
                                    className="size-4 shrink-0"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                {place}
                            </span>
                        )}
                        {pnl && (
                            <span className="flex items-center gap-1.5">
                                <GraduationCap
                                    className="size-4 shrink-0"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                {t('profile.pnl_line', {
                                    program: pnl.study_program,
                                    year: String(pnl.entry_year),
                                })}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
}
