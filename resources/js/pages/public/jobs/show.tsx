import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    ArrowLeft,
    Banknote,
    Briefcase,
    Building2,
    CalendarClock,
    ExternalLink,
    Mail,
    MapPin,
} from 'lucide-react';
import { Alert } from '@/components/site/alert';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { useSalaryText } from '@/components/site/job-card';
import { ProseContent } from '@/components/site/prose-content';
import { SeoHead } from '@/components/site/seo-head';
import { Tag } from '@/components/site/tag';
import { formatDate } from '@/lib/utils';
import { index as jobsIndex } from '@/routes/jobs';
import type { JobCardData } from '@/types';

type Props = {
    job: JobCardData & {
        description: string;
        apply_url: string | null;
        apply_email: string | null;
        share_image_url: string | null;
    };
};

const iconProps = {
    className: 'mt-0.5 size-5 shrink-0 text-body',
    strokeWidth: 1.75,
    'aria-hidden': true,
} as const;

export default function JobShow({ job }: Props) {
    const { t } = useLaravelReactI18n();
    const salary = useSalaryText()(job);

    return (
        <>
            <SeoHead
                title={`${job.title} — ${job.company_name}`}
                description={`${job.company_name} · ${job.location}`}
                image={job.share_image_url}
            />
            <Container className="flex flex-col gap-6 py-8 md:py-12">
                <Link
                    href={jobsIndex()}
                    className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-ink hover:underline"
                >
                    <ArrowLeft
                        className="size-5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    {t('jobs.back')}
                </Link>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Avatar
                        src={job.company_logo_url}
                        name={job.company_name}
                        size="lg"
                        className="rounded-xl"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink md:text-4xl">
                            {job.title}
                        </h1>
                        <p className="text-lg font-semibold text-ink">
                            {job.company_name}
                        </p>
                    </div>
                </div>

                {!job.is_open && (
                    <Alert variant="warning">{t('jobs.closed')}</Alert>
                )}

                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <ProseContent
                        html={job.description}
                        className="min-w-0 lg:order-first"
                    />

                    <Card className="order-first flex h-fit flex-col gap-5 p-5 lg:sticky lg:top-24 lg:order-none">
                        <div className="flex gap-3">
                            <MapPin {...iconProps} />
                            <p className="font-semibold text-ink">
                                {job.location}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Briefcase {...iconProps} />
                            <div className="flex flex-wrap gap-2">
                                <Tag>
                                    {t(
                                        `enums.employment_type.${job.employment_type}`,
                                    )}
                                </Tag>
                                <Tag>
                                    {t(
                                        `enums.work_arrangement.${job.work_arrangement}`,
                                    )}
                                </Tag>
                            </div>
                        </div>
                        {salary && (
                            <div className="flex gap-3">
                                <Banknote {...iconProps} />
                                <div>
                                    <p className="font-semibold text-ink">
                                        {salary}
                                    </p>
                                    <p className="text-sm text-body">
                                        {t('jobs.salary_per_month')}
                                    </p>
                                </div>
                            </div>
                        )}
                        <div className="flex gap-3">
                            <CalendarClock {...iconProps} />
                            <p className="font-semibold text-ink">
                                {job.deadline
                                    ? t('jobs.deadline', {
                                          date: formatDate(job.deadline),
                                      })
                                    : t('jobs.no_deadline')}
                            </p>
                        </div>
                        {job.created_at && (
                            <div className="flex gap-3">
                                <Building2 {...iconProps} />
                                <p className="text-sm text-body">
                                    {t('jobs.posted_on', {
                                        date: formatDate(job.created_at),
                                    })}
                                </p>
                            </div>
                        )}
                        {job.is_open && (job.apply_url || job.apply_email) && (
                            <div className="flex flex-col gap-2 border-t border-border pt-5">
                                <p className="font-semibold text-ink">
                                    {t('jobs.apply_title')}
                                </p>
                                {job.apply_url && (
                                    <Button
                                        asChild
                                        size="lg"
                                        className="w-full"
                                    >
                                        <a
                                            href={job.apply_url}
                                            target="_blank"
                                            rel="noopener noreferrer nofollow"
                                        >
                                            {t('jobs.apply')}
                                            <ExternalLink aria-hidden="true" />
                                        </a>
                                    </Button>
                                )}
                                {job.apply_email && (
                                    <Button
                                        asChild
                                        variant={
                                            job.apply_url
                                                ? 'outline'
                                                : 'primary'
                                        }
                                        size="lg"
                                        className="w-full"
                                    >
                                        <a href={`mailto:${job.apply_email}`}>
                                            <Mail aria-hidden="true" />
                                            <span className="truncate">
                                                {job.apply_url
                                                    ? job.apply_email
                                                    : t('jobs.apply_email')}
                                            </span>
                                        </a>
                                    </Button>
                                )}
                            </div>
                        )}
                    </Card>
                </div>
            </Container>
        </>
    );
}
