import { Link, router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Clock } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Badge } from '@/components/site/badge';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { ConfirmModal } from '@/components/site/confirm-modal';
import { formatDate } from '@/lib/utils';
import { show as alumniShow } from '@/routes/alumni';
import recommendations from '@/routes/recommendations';
import type { RecommendationCardData } from '@/types';

const DAY = 86_400_000;

/**
 * An applicant waiting for (or past) the viewer's recommendation. Only
 * "Rekomendasikan" and "Lewati" — there is no reject (DESIGN.md 4.7).
 */
export function RecommendationRequestCard({
    request,
}: {
    request: RecommendationCardData;
}) {
    const { t } = useLaravelReactI18n();
    const [confirm, setConfirm] = useState<'approve' | 'skip' | null>(null);
    const [processing, setProcessing] = useState(false);
    const { applicant } = request;
    const waiting = request.status === 'pending';
    const daysLeft = Math.max(
        0,
        Math.ceil((new Date(request.expires_at).getTime() - Date.now()) / DAY),
    );

    const respond = () => {
        if (!confirm) {
            return;
        }

        setProcessing(true);
        router.post(
            confirm === 'approve'
                ? recommendations.approve.url(request.id)
                : recommendations.skip.url(request.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setConfirm(null);
                },
            },
        );
    };

    return (
        <Card className="flex flex-col gap-4 p-5">
            <div className="flex gap-4">
                <Avatar
                    src={applicant.photo_url}
                    name={applicant.name}
                    size="lg"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-lg font-bold text-ink">
                        {applicant.name}
                    </p>
                    {applicant.headline && (
                        <p className="text-ink">{applicant.headline}</p>
                    )}
                    <p className="text-sm text-body">
                        {applicant.study_program} ·{' '}
                        {t(`enums.study_level.${applicant.level}`)}
                    </p>
                    <p className="text-sm text-body">
                        {t('alumni.card.major_years', {
                            major: applicant.major,
                            entry: String(applicant.entry_year),
                            graduation: String(applicant.graduation_year),
                        })}
                    </p>
                    {applicant.nim && (
                        <p className="text-sm text-body">
                            {t('profile.pnl.nim_line', { nim: applicant.nim })}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                {waiting ? (
                    <span className="flex items-center gap-1.5 text-body">
                        <Clock
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                        {t('alumni.card.expires_in', {
                            days: String(daysLeft),
                        })}
                    </span>
                ) : (
                    <Badge
                        variant={
                            request.status === 'approved'
                                ? 'success'
                                : 'neutral'
                        }
                    >
                        {t(`alumni.card.status.${request.status}`)}
                        {request.responded_at &&
                            ` · ${formatDate(request.responded_at)}`}
                    </Badge>
                )}
                {waiting && (
                    <Link
                        href={alumniShow(applicant.username)}
                        className="inline-flex min-h-11 items-center font-semibold text-ink underline decoration-primary decoration-2 underline-offset-4"
                    >
                        {t('alumni.card.view_profile')}
                    </Link>
                )}
            </div>
            {waiting && (
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Button onClick={() => setConfirm('approve')}>
                        {t('alumni.card.approve')}
                    </Button>
                    <Button variant="ghost" onClick={() => setConfirm('skip')}>
                        {t('alumni.card.skip')}
                    </Button>
                </div>
            )}
            <ConfirmModal
                open={confirm !== null}
                onOpenChange={(open) => !open && setConfirm(null)}
                title={
                    confirm === 'skip'
                        ? t('alumni.card.skip_title')
                        : t('alumni.card.approve_title')
                }
                message={
                    confirm === 'skip'
                        ? t('alumni.card.skip_confirm', {
                              name: applicant.name,
                          })
                        : t('alumni.card.approve_confirm', {
                              name: applicant.name,
                          })
                }
                confirmLabel={
                    confirm === 'skip'
                        ? t('alumni.card.skip')
                        : t('alumni.card.approve')
                }
                variant={confirm === 'skip' ? 'dark' : 'primary'}
                processing={processing}
                onConfirm={respond}
            />
        </Card>
    );
}
