import { useLaravelReactI18n } from 'laravel-react-i18n';
import { UsersRound } from 'lucide-react';
import { CommunityCard } from '@/components/site/community-card';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { SeoHead } from '@/components/site/seo-head';
import type { CommunityCardData, Paginated } from '@/types';

export default function CommunitiesIndex({
    communities,
}: {
    communities: Paginated<CommunityCardData>;
}) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <SeoHead
                title={t('communities.title')}
                description={t('communities.subtitle')}
            />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title={t('communities.title')}
                    subtitle={t('communities.subtitle')}
                />
                {communities.data.length > 0 ? (
                    <>
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {communities.data.map((community) => (
                                <CommunityCard
                                    key={community.id}
                                    community={community}
                                />
                            ))}
                        </div>
                        <Pagination paginator={communities} />
                    </>
                ) : (
                    <EmptyState
                        icon={UsersRound}
                        title={t('communities.empty_title')}
                        description={t('communities.empty_description')}
                    />
                )}
            </Container>
        </>
    );
}
