import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ChevronRight } from 'lucide-react';
import { RecommendationRequestCard } from '@/components/alumni/recommendation-request-card';
import { IndicatorDot } from '@/components/site/indicator-dot';
import { index as recommendationsIndex } from '@/routes/recommendations';
import type { RecommendationCardData } from '@/types';

/** Up to three waiting requests on Profil Saya, with "Lihat semua". */
export function PendingRecommendationsPreview({
    requests,
    total,
}: {
    requests: RecommendationCardData[];
    total: number;
}) {
    const { t } = useLaravelReactI18n();

    if (requests.length === 0) {
        return null;
    }

    return (
        <section
            className="flex flex-col gap-4"
            aria-labelledby="pending-recommendations-title"
        >
            <div className="flex items-center justify-between gap-3">
                <h2
                    id="pending-recommendations-title"
                    className="flex min-w-0 items-center gap-2 text-lg font-bold text-ink md:text-xl"
                >
                    {t('alumni.pending_preview.title', {
                        count: String(total),
                    })}
                    <IndicatorDot label={t('site.pending_recommendations')} />
                </h2>
                <Link
                    href={recommendationsIndex()}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold whitespace-nowrap text-ink hover:underline"
                >
                    {t('alumni.pending_preview.see_all')}
                    <ChevronRight
                        className="size-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                </Link>
            </div>
            <div className="flex flex-col gap-4">
                {requests.map((request) => (
                    <RecommendationRequestCard
                        key={request.id}
                        request={request}
                    />
                ))}
            </div>
        </section>
    );
}
