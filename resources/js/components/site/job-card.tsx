import { Link } from '@inertiajs/react';
import { CalendarClock, MapPin } from 'lucide-react';
import { Avatar } from '@/components/site/avatar';
import { Badge } from '@/components/site/badge';
import { Card } from '@/components/site/card';
import { Tag } from '@/components/site/tag';
import { cn, formatDate, formatRupiah } from '@/lib/utils';
import { show as jobShow } from '@/routes/jobs';
import type { JobCardData } from '@/types';
import { employmentTypeLabels, workArrangementLabels } from '@/lib/labels';

/** Salary text for a range where either end may be missing; null when both are. */
export function useSalaryText() {
    return (job: Pick<JobCardData, 'salary_min' | 'salary_max'>) => {
        const { salary_min: min, salary_max: max } = job;

        if (min !== null && max !== null) {
            return min === max
                ? formatRupiah(min)
                : `${formatRupiah(min)} – ${formatRupiah(max)}`;
        }

        if (min !== null) {
            return `Mulai ${formatRupiah(min)}`;
        }

        if (max !== null) {
            return `Hingga ${formatRupiah(max)}`;
        }

        return null;
    };
}

/** Job teaser: logo, position, company, place, type tags, salary, deadline. The whole card is the link. */
export function JobCard({
    job,
    className,
}: {
    job: JobCardData;
    className?: string;
}) {
    const salary = useSalaryText()(job);

    return (
        <Card
            interactive
            className={cn(
                'group relative flex min-w-0 flex-col gap-4 p-5 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                className,
            )}
        >
            <div className="flex gap-4">
                <Avatar
                    src={job.company_logo_url}
                    name={job.company_name}
                    size="md"
                    className="rounded-lg"
                />
                <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="line-clamp-2 text-lg leading-snug font-bold text-ink">
                        <Link
                            href={jobShow(job.slug)}
                            className="after:absolute after:inset-0 after:content-['']"
                        >
                            {job.title}
                        </Link>
                    </h3>
                    <p className="truncate font-medium text-ink">
                        {job.company_name}
                    </p>
                    <p className="flex items-center gap-1.5 text-sm text-body">
                        <MapPin
                            className="size-4 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                        <span className="truncate">{job.location}</span>
                    </p>
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                <Tag>{employmentTypeLabels[job.employment_type]}</Tag>
                <Tag>{workArrangementLabels[job.work_arrangement]}</Tag>
                {!job.is_open && <Badge variant="danger">Ditutup</Badge>}
            </div>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                {salary && (
                    <span className="font-semibold text-ink">{salary}</span>
                )}
                <span className="flex items-center gap-1.5 text-body">
                    <CalendarClock
                        className="size-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    {job.deadline
                        ? `Batas waktu ${formatDate(job.deadline)}`
                        : 'Tanpa batas waktu'}
                </span>
            </div>
        </Card>
    );
}
