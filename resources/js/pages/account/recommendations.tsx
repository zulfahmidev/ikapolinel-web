import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { History, Inbox } from 'lucide-react';
import { RecommendationRequestCard } from '@/components/alumni/recommendation-request-card';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { SectionHeading } from '@/components/site/section-heading';
import { SeoHead } from '@/components/site/seo-head';
import { Tabs } from '@/components/site/tabs';
import { index as recommendationsIndex } from '@/routes/recommendations';
import type { RecommendationCardData } from '@/types';

type Props = {
    tab: 'pending' | 'history';
    requests: RecommendationCardData[];
    pendingCount: number;
};

/** "Permintaan Rekomendasi": Menunggu (count) and Riwayat. */
export default function Recommendations({
    tab,
    requests,
    pendingCount,
}: Props) {
    const { t } = useLaravelReactI18n();

    const list =
        requests.length > 0 ? (
            <div className="flex flex-col gap-4">
                {requests.map((request) => (
                    <RecommendationRequestCard
                        key={request.id}
                        request={request}
                    />
                ))}
            </div>
        ) : tab === 'pending' ? (
            <EmptyState
                icon={Inbox}
                title={t('alumni.recommendations.empty_pending')}
            />
        ) : (
            <EmptyState
                icon={History}
                title={t('alumni.recommendations.empty_history')}
            />
        );

    return (
        <>
            <SeoHead title={t('alumni.recommendations.title')} noindex />
            <Container className="flex max-w-3xl flex-col gap-6 py-8 md:py-12">
                <SectionHeading
                    as="h1"
                    title={t('alumni.recommendations.title')}
                    subtitle={t('alumni.recommendations.subtitle')}
                />
                <Tabs
                    value={tab}
                    onValueChange={(value) =>
                        router.get(
                            recommendationsIndex.url(),
                            value === 'history' ? { tab: 'history' } : {},
                            { preserveScroll: true, replace: true },
                        )
                    }
                    items={[
                        {
                            value: 'pending',
                            label: t('alumni.recommendations.tab_pending'),
                            count: pendingCount,
                            content: tab === 'pending' ? list : null,
                        },
                        {
                            value: 'history',
                            label: t('alumni.recommendations.tab_history'),
                            content: tab === 'history' ? list : null,
                        },
                    ]}
                />
            </Container>
        </>
    );
}
