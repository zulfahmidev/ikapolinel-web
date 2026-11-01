import { Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/site/button';
import { CommunityCard } from '@/components/site/community-card';
import { Container } from '@/components/site/container';
import { EventCard } from '@/components/site/event-card';
import { JobCard } from '@/components/site/job-card';
import { NewsCard } from '@/components/site/news-card';
import { SectionHeading } from '@/components/site/section-heading';
import { SeoHead } from '@/components/site/seo-head';
import { cn } from '@/lib/utils';
import { register } from '@/routes';
import { index as alumniIndex } from '@/routes/alumni';
import { index as communitiesIndex } from '@/routes/communities';
import { index as eventsIndex } from '@/routes/events';
import { index as jobsIndex } from '@/routes/jobs';
import { index as newsIndex } from '@/routes/news';
import { show as profileShow } from '@/routes/profile';
import type {
    CommunityCardData,
    EventCardData,
    JobCardData,
    NewsCardData,
} from '@/types';

type Props = {
    latestNews: NewsCardData[];
    upcomingEvents: EventCardData[];
    latestJobs: JobCardData[];
    communities: CommunityCardData[];
    verifiedAlumniCount: number;
};

/** Section with heading + "Lihat semua"; backgrounds alternate white/surface. */
function HomeSection({
    title,
    subtitle,
    href,
    tone,
    children,
}: {
    title: string;
    subtitle?: string;
    href: string;
    tone: 'white' | 'surface';
    children: ReactNode;
}) {
    const { t } = useLaravelReactI18n();

    return (
        <section
            className={cn('py-12 md:py-20', tone === 'surface' && 'bg-surface')}
        >
            <Container className="flex flex-col gap-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <SectionHeading title={title} subtitle={subtitle} />
                    <Link
                        href={href}
                        className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline decoration-primary decoration-2 underline-offset-4 hover:decoration-primary-dark"
                    >
                        {t('home.see_all')}
                        <ArrowRight
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                    </Link>
                </div>
                {children}
            </Container>
        </section>
    );
}

/** Phones: horizontal snap carousel; from `md`: a grid. */
const carousel =
    '-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 *:w-[85%] *:shrink-0 *:snap-start md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 md:*:w-auto';

export default function Home({
    latestNews,
    upcomingEvents,
    latestJobs,
    communities,
    verifiedAlumniCount,
}: Props) {
    const { t } = useLaravelReactI18n();
    const user = usePage().props.auth.user;

    return (
        <>
            <SeoHead title={t('nav.home')} description={t('app.tagline')} />

            <section className="bg-ink">
                <Container className="grid gap-8 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                    <div className="flex flex-col gap-6">
                        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-background md:text-5xl">
                            {t('home.hero.title_before')}{' '}
                            <span className="text-primary">
                                {t('home.hero.title_highlight')}
                            </span>
                        </h1>
                        <p className="max-w-2xl text-lg text-surface">
                            {t('home.hero.subtitle')}
                        </p>
                        <div>
                            <Button size="lg" asChild>
                                <Link href={user ? profileShow() : register()}>
                                    {user
                                        ? t('nav.my_profile')
                                        : t('home.hero.cta')}
                                </Link>
                            </Button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-1 border-l-4 border-primary pl-4">
                        <span className="text-4xl font-extrabold text-background tabular-nums md:text-5xl">
                            {verifiedAlumniCount.toLocaleString('id-ID')}
                        </span>
                        <span className="text-surface">
                            {t('home.stats.verified_alumni')}
                        </span>
                    </div>
                </Container>
            </section>

            {latestNews.length > 0 && (
                <HomeSection
                    title={t('home.news.title')}
                    href={newsIndex.url()}
                    tone="white"
                >
                    <div
                        className={cn(
                            carousel,
                            'md:grid-cols-2 lg:grid-cols-3',
                        )}
                    >
                        {latestNews.map((news) => (
                            <NewsCard key={news.id} news={news} />
                        ))}
                    </div>
                </HomeSection>
            )}

            {upcomingEvents.length > 0 && (
                <HomeSection
                    title={t('home.events.title')}
                    href={eventsIndex.url()}
                    tone="surface"
                >
                    <div
                        className={cn(
                            carousel,
                            'md:grid-cols-2 lg:grid-cols-3',
                        )}
                    >
                        {upcomingEvents.map((event) => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                </HomeSection>
            )}

            {latestJobs.length > 0 && (
                <HomeSection
                    title={t('home.jobs.title')}
                    href={jobsIndex.url()}
                    tone="white"
                >
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {latestJobs.map((job) => (
                            <JobCard key={job.id} job={job} />
                        ))}
                    </div>
                </HomeSection>
            )}

            {communities.length > 0 && (
                <HomeSection
                    title={t('home.communities.title')}
                    subtitle={t('home.communities.subtitle')}
                    href={communitiesIndex.url()}
                    tone="surface"
                >
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {communities.map((community) => (
                            <CommunityCard
                                key={community.id}
                                community={community}
                            />
                        ))}
                    </div>
                </HomeSection>
            )}

            <section className="bg-primary">
                <Container className="flex flex-col items-start gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-16">
                    <div className="max-w-2xl">
                        <h2 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
                            {t('home.cta.title')}
                        </h2>
                        <p className="mt-2 text-ink">{t('home.cta.text')}</p>
                    </div>
                    <Button
                        asChild
                        size="lg"
                        variant="dark"
                        className="shrink-0"
                    >
                        <Link
                            href={
                                user
                                    ? user.is_verified_alumni
                                        ? alumniIndex()
                                        : profileShow()
                                    : register()
                            }
                        >
                            {user?.is_verified_alumni
                                ? t('home.cta.directory')
                                : t('home.cta.button')}
                        </Link>
                    </Button>
                </Container>
            </section>
        </>
    );
}
