import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Briefcase, CalendarDays, Users } from 'lucide-react';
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

/** Benefits listed in the yellow call-to-action section. */
const ctaBenefits = [
    { title: 'Direktori alumni terverifikasi', icon: Users },
    { title: 'Info lowongan kerja', icon: Briefcase },
    { title: 'Acara & komunitas alumni', icon: CalendarDays },
];

type Props = {
    latestNews: NewsCardData[];
    upcomingEvents: EventCardData[];
    latestJobs: JobCardData[];
    communities: CommunityCardData[];
    stats: Record<(typeof STATS)[number], number>;
};

/** Hero stats, in display order. */
const STATS = ['alumni', 'jobs', 'events', 'communities'] as const;

const statLabels: Record<(typeof STATS)[number], string> = {
    alumni: 'Alumni Terdaftar',
    jobs: 'Lowongan Aktif',
    events: 'Acara Tahunan',
    communities: 'Komunitas',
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
                        Lihat semua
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
    '-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 *:w-[85%] *:shrink-0 *:snap-start md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 md:*:w-auto';

export default function Home({
    latestNews,
    upcomingEvents,
    latestJobs,
    communities,
    stats,
}: Props) {
    const user = usePage().props.auth.user;

    return (
        <>
            <SeoHead
                title="Beranda"
                description="Ikatan Alumni Politeknik Negeri Lhokseumawe"
            />

            <section className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-ink">
                <img
                    src="/images/campus-pnl-1280.webp"
                    srcSet="/images/campus-pnl-768.webp 768w, /images/campus-pnl-1280.webp 1280w, /images/campus-pnl-1920.webp 1920w"
                    sizes="100vw"
                    alt=""
                    fetchPriority="high"
                    className="absolute inset-0 -z-10 size-full object-cover"
                />
                {/* Ink overlay keeps white text readable on the photo (DESIGN.md 3.3). */}
                <div
                    className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/70"
                    aria-hidden="true"
                />
                <Container className="flex flex-1 flex-col justify-center gap-5 py-10 md:gap-6 md:py-14">
                    <h1 className="max-w-4xl text-4xl leading-tight font-extrabold tracking-tight text-background sm:text-5xl lg:text-7xl">
                        Terhubung kembali dengan sesama{' '}
                        <span className="text-primary">alumni PNL</span>
                    </h1>
                    <p className="max-w-2xl text-lg text-surface md:text-xl">
                        Berita, acara, lowongan kerja, komunitas, dan jejaring
                        alumni Politeknik Negeri Lhokseumawe dalam satu tempat.
                    </p>
                    <div>
                        <Button size="lg" asChild>
                            <Link href={user ? profileShow() : register()}>
                                {user ? 'Profil Saya' : 'Daftar sekarang'}
                            </Link>
                        </Button>
                    </div>
                </Container>
                <Container className="pb-8 md:pb-14">
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-background/20 pt-6 md:pt-8 lg:grid-cols-4">
                        {STATS.map((key) => (
                            <div
                                key={key}
                                className="flex flex-col gap-1 border-l-4 border-primary pl-4"
                            >
                                <dt className="order-last text-sm text-surface md:text-base">
                                    {statLabels[key]}
                                </dt>
                                <dd className="text-3xl font-extrabold text-background tabular-nums md:text-5xl">
                                    {stats[key].toLocaleString('id-ID')}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Container>
            </section>

            {latestNews.length > 0 && (
                <HomeSection
                    title="Berita Terbaru"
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
                    title="Acara Terdekat"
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
                    title="Lowongan Terbaru"
                    href={jobsIndex.url()}
                    tone="white"
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        {latestJobs.map((job) => (
                            <JobCard key={job.id} job={job} />
                        ))}
                    </div>
                </HomeSection>
            )}

            {communities.length > 0 && (
                <HomeSection
                    title="Komunitas Alumni"
                    subtitle="Bergabung dengan kegiatan alumni sesuai jurusan, minat, dan daerah."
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
                <Container className="flex flex-col items-center py-16 text-center md:py-20">
                    <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
                        Bergabunglah dengan Jejaring Alumni PNL
                    </h2>
                    <p className="mt-4 max-w-2xl text-lg text-ink">
                        Temukan kembali teman seangkatan, perluas peluang karier
                        lewat sesama alumni, dan ikuti kegiatan alumni dari
                        berbagai jurusan dan daerah.
                    </p>
                    <ul className="mt-8 flex w-fit flex-col gap-4 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-8">
                        {ctaBenefits.map((benefit) => (
                            <li
                                key={benefit.title}
                                className="flex items-center gap-3 font-semibold text-ink"
                            >
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-primary">
                                    <benefit.icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                {benefit.title}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                        {!user?.is_verified_alumni && (
                            <Button asChild size="lg" variant="dark">
                                <Link href={user ? profileShow() : register()}>
                                    {user
                                        ? 'Verifikasi Status Alumni'
                                        : 'Bergabung Sekarang'}
                                </Link>
                            </Button>
                        )}
                        <Button
                            asChild
                            size="lg"
                            variant={
                                user?.is_verified_alumni ? 'dark' : 'outline'
                            }
                            className={cn(
                                !user?.is_verified_alumni &&
                                    'hover:bg-ink hover:text-background',
                            )}
                        >
                            <Link href={alumniIndex()}>Lihat Alumni</Link>
                        </Button>
                    </div>
                </Container>
            </section>
        </>
    );
}
