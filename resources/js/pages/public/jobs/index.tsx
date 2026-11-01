import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Briefcase, Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { Drawer } from '@/components/site/drawer';
import { EmptyState } from '@/components/site/empty-state';
import { Field } from '@/components/site/field';
import { JobCard } from '@/components/site/job-card';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { TextInput } from '@/components/site/text-input';
import { index as jobsIndex } from '@/routes/jobs';
import type { JobCardData, Paginated } from '@/types';

type Filters = {
    employment_type: string;
    work_arrangement: string;
    location: string;
    search: string;
};

type Props = {
    jobs: Paginated<JobCardData>;
    filters: Filters;
    employmentTypes: string[];
    workArrangements: string[];
    locations: string[];
};

const EMPTY: Filters = {
    employment_type: '',
    work_arrangement: '',
    location: '',
    search: '',
};

function visit(filters: Filters) {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ''),
    );

    router.get(jobsIndex.url(), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

export default function JobsIndex({
    jobs,
    filters,
    employmentTypes,
    workArrangements,
    locations,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [search, setSearch] = useState(filters.search);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [draft, setDraft] = useState<Filters>(filters);
    const activeCount = [
        filters.employment_type,
        filters.work_arrangement,
        filters.location,
    ].filter((value) => value !== '').length;
    const filtered = activeCount > 0 || filters.search !== '';

    const selects = (
        values: Filters,
        onChange: (key: keyof Filters, value: string) => void,
        idPrefix: string,
    ) => (
        <>
            <Field
                id={`${idPrefix}-employment-type`}
                label={t('jobs.employment_type')}
            >
                <Select
                    value={values.employment_type}
                    placeholder={t('jobs.all_employment_types')}
                    options={employmentTypes.map((value) => ({
                        value,
                        label: t(`enums.employment_type.${value}`),
                    }))}
                    onChange={(event) =>
                        onChange('employment_type', event.target.value)
                    }
                />
            </Field>
            <Field
                id={`${idPrefix}-work-arrangement`}
                label={t('jobs.work_arrangement')}
            >
                <Select
                    value={values.work_arrangement}
                    placeholder={t('jobs.all_work_arrangements')}
                    options={workArrangements.map((value) => ({
                        value,
                        label: t(`enums.work_arrangement.${value}`),
                    }))}
                    onChange={(event) =>
                        onChange('work_arrangement', event.target.value)
                    }
                />
            </Field>
            <Field id={`${idPrefix}-location`} label={t('jobs.location')}>
                <Select
                    value={values.location}
                    placeholder={t('jobs.all_locations')}
                    options={locations.map((value) => ({
                        value,
                        label: value,
                    }))}
                    onChange={(event) =>
                        onChange('location', event.target.value)
                    }
                />
            </Field>
        </>
    );

    return (
        <>
            <SeoHead title={t('jobs.title')} description={t('jobs.subtitle')} />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title={t('jobs.title')}
                    subtitle={t('jobs.subtitle')}
                />

                <div className="flex gap-2">
                    <form
                        role="search"
                        onSubmit={(event: FormEvent) => {
                            event.preventDefault();
                            visit({ ...filters, search: search.trim() });
                        }}
                        className="flex flex-1 gap-2"
                    >
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-body"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <TextInput
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder={t('jobs.search')}
                                aria-label={t('jobs.search')}
                                className="pl-10"
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="dark"
                            className="max-sm:hidden"
                        >
                            {t('jobs.search_submit')}
                        </Button>
                    </form>
                    <Drawer
                        open={drawerOpen}
                        onOpenChange={(open) => {
                            setDraft(filters);
                            setDrawerOpen(open);
                        }}
                        side="bottom"
                        title={t('jobs.filters_title')}
                        trigger={
                            <Button variant="outline" className="lg:hidden">
                                <SlidersHorizontal aria-hidden="true" />
                                {t('jobs.filters')}
                                {activeCount > 0 && ` (${activeCount})`}
                            </Button>
                        }
                        footer={
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setDraft({
                                            ...EMPTY,
                                            search: filters.search,
                                        })
                                    }
                                >
                                    {t('jobs.reset_filters')}
                                </Button>
                                <Button
                                    onClick={() => {
                                        visit(draft);
                                        setDrawerOpen(false);
                                    }}
                                >
                                    {t('jobs.apply_filters')}
                                </Button>
                            </>
                        }
                    >
                        <div className="flex flex-col gap-4">
                            {selects(
                                draft,
                                (key, value) =>
                                    setDraft((current) => ({
                                        ...current,
                                        [key]: value,
                                    })),
                                'drawer',
                            )}
                        </div>
                    </Drawer>
                </div>

                <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
                    <aside className="hidden flex-col gap-4 lg:flex">
                        {selects(
                            filters,
                            (key, value) => visit({ ...filters, [key]: value }),
                            'side',
                        )}
                        {filtered && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="self-start"
                                onClick={() => {
                                    setSearch('');
                                    visit(EMPTY);
                                }}
                            >
                                <X aria-hidden="true" />
                                {t('jobs.reset_filters')}
                            </Button>
                        )}
                    </aside>

                    <div className="flex min-w-0 flex-col gap-8">
                        {jobs.data.length > 0 ? (
                            <>
                                <div className="grid gap-4 md:grid-cols-2">
                                    {jobs.data.map((job) => (
                                        <JobCard key={job.id} job={job} />
                                    ))}
                                </div>
                                <Pagination paginator={jobs} />
                            </>
                        ) : (
                            <EmptyState
                                icon={Briefcase}
                                title={t('jobs.empty_title')}
                                description={
                                    filtered
                                        ? t('jobs.empty_filtered')
                                        : t('jobs.empty_description')
                                }
                                action={
                                    filtered ? (
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setSearch('');
                                                visit(EMPTY);
                                            }}
                                        >
                                            {t('jobs.reset_filters')}
                                        </Button>
                                    ) : undefined
                                }
                            />
                        )}
                    </div>
                </div>
            </Container>
        </>
    );
}
