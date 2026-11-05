import { router } from '@inertiajs/react';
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
                title="Tidak ada permintaan yang menunggu."
            />
        ) : (
            <EmptyState icon={History} title="Belum ada riwayat rekomendasi." />
        );

    return (
        <>
            <SeoHead title="Permintaan Rekomendasi" noindex />
            <Container className="flex max-w-3xl flex-col gap-6 py-8 md:py-12">
                <SectionHeading
                    as="h1"
                    title="Permintaan Rekomendasi"
                    subtitle="Alumni yang meminta Anda mengonfirmasi bahwa mereka alumni PNL. Permintaan kedaluwarsa setelah 14 hari."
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
                            label: 'Menunggu',
                            count: pendingCount,
                            content: tab === 'pending' ? list : null,
                        },
                        {
                            value: 'history',
                            label: 'Riwayat',
                            content: tab === 'history' ? list : null,
                        },
                    ]}
                />
            </Container>
        </>
    );
}
