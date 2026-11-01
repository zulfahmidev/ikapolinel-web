import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Avatar } from '@/components/site/avatar';
import { Card } from '@/components/site/card';
import { TextLink } from '@/components/site/text-link';
import { index as jobsIndex, show as jobShow } from '@/routes/jobs';
import type { JobCardData } from '@/types';

export function LatestJobsWidget({ jobs }: { jobs: JobCardData[] }) {
    const { t } = useLaravelReactI18n();

    return (
        <Card className="flex flex-col gap-4 p-5">
            <h2 className="font-bold text-ink">{t('profile.widgets.jobs')}</h2>
            {jobs.length > 0 ? (
                <ul className="flex flex-col gap-3">
                    {jobs.map((job) => (
                        <li key={job.id}>
                            <Link
                                href={jobShow(job.slug)}
                                className="group flex items-start gap-3"
                            >
                                <Avatar
                                    src={job.company_logo_url}
                                    name={job.company_name}
                                    size="sm"
                                    className="rounded-lg"
                                />
                                <span className="flex min-w-0 flex-col">
                                    <span className="line-clamp-2 font-semibold text-ink group-hover:underline">
                                        {job.title}
                                    </span>
                                    <span className="truncate text-sm text-body">
                                        {job.company_name} · {job.location}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-body">
                    {t('profile.widgets.jobs_empty')}
                </p>
            )}
            <TextLink href={jobsIndex()} className="self-start text-sm">
                {t('profile.widgets.see_all')}
            </TextLink>
        </Card>
    );
}
