import { Link, router } from '@inertiajs/react';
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
import { studyLevelLabels } from '@/lib/labels';

const DAY = 86_400_000;

const statusLabel: Record<string, string> = {
    approved: 'Direkomendasikan',
    skipped: 'Dilewati',
    expired: 'Kedaluwarsa',
    cancelled: 'Dibatalkan',
    pending: 'Menunggu',
};

/**
 * An applicant waiting for (or past) the viewer's recommendation. Only
 * "Rekomendasikan" and "Lewati" — there is no reject (DESIGN.md 4.7).
 */
export function RecommendationRequestCard({
    request,
}: {
    request: RecommendationCardData;
}) {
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
                        {studyLevelLabels[applicant.level]}
                    </p>
                    <p className="text-sm text-body">
                        Jurusan {applicant.major} ·{' '}
                        {String(applicant.entry_year)}–
                        {String(applicant.graduation_year)}
                    </p>
                    {applicant.nim && (
                        <p className="text-sm text-body">NIM {applicant.nim}</p>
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
                        Kedaluwarsa dalam {String(daysLeft)} hari
                    </span>
                ) : (
                    <Badge
                        variant={
                            request.status === 'approved'
                                ? 'success'
                                : 'neutral'
                        }
                    >
                        {statusLabel[request.status]}
                        {request.responded_at &&
                            ` · ${formatDate(request.responded_at)}`}
                    </Badge>
                )}
                {waiting && (
                    <Link
                        href={alumniShow(applicant.username)}
                        className="inline-flex min-h-11 items-center font-semibold text-ink underline decoration-primary decoration-2 underline-offset-4"
                    >
                        Lihat profil
                    </Link>
                )}
            </div>
            {waiting && (
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Button onClick={() => setConfirm('approve')}>
                        Rekomendasikan
                    </Button>
                    <Button variant="ghost" onClick={() => setConfirm('skip')}>
                        Lewati
                    </Button>
                </div>
            )}
            <ConfirmModal
                open={confirm !== null}
                onOpenChange={(open) => !open && setConfirm(null)}
                title={
                    confirm === 'skip'
                        ? 'Lewati permintaan ini?'
                        : 'Rekomendasikan alumni ini?'
                }
                message={
                    confirm === 'skip'
                        ? `Saya tidak cukup mengenal ${applicant.name}. Permintaan ini akan dilewati tanpa pemberitahuan penolakan.`
                        : `Saya mengenal ${applicant.name} dan menyatakan bahwa ia adalah alumni Politeknik Negeri Lhokseumawe.`
                }
                confirmLabel={confirm === 'skip' ? 'Lewati' : 'Rekomendasikan'}
                variant={confirm === 'skip' ? 'dark' : 'primary'}
                processing={processing}
                onConfirm={respond}
            />
        </Card>
    );
}
