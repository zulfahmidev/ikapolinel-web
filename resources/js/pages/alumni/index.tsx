import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Search, SlidersHorizontal, UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlumniCard } from '@/components/site/alumni-card';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { Drawer } from '@/components/site/drawer';
import { EmptyState } from '@/components/site/empty-state';
import { Field } from '@/components/site/field';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { TextInput } from '@/components/site/text-input';
import { index as alumniIndex } from '@/routes/alumni';
import type { AlumniCardData, Option, Paginated } from '@/types';

type Filters = {
    major_id: number | null;
    study_program_id: number | null;
    entry_year: number | null;
    graduation_year: number | null;
    city: string;
    q: string;
};

type Props = {
    alumni: Paginated<AlumniCardData>;
    filters: Filters;
    options: {
        majors: Option[];
        studyPrograms: (Option & { major_id: number })[];
        years: number[];
    };
};

const EMPTY: Filters = {
    major_id: null,
    study_program_id: null,
    entry_year: null,
    graduation_year: null,
    city: '',
    q: '',
};

function visit(filters: Filters) {
    const query = Object.fromEntries(
        Object.entries(filters).filter(
            ([, value]) => value !== null && value !== '',
        ),
    );

    router.get(alumniIndex.url(), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

const toNumber = (value: string) => (value === '' ? null : Number(value));

/** Alumni directory (verified alumni only), never indexed by search engines. */
export default function AlumniDirectory({ alumni, filters, options }: Props) {
    const { t } = useLaravelReactI18n();
    const [q, setQ] = useState(filters.q);
    const [draft, setDraft] = useState<Filters>(filters);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const active = [
        filters.major_id,
        filters.study_program_id,
        filters.entry_year,
        filters.graduation_year,
        filters.city || null,
    ].filter((value) => value !== null).length;
    const filtered = active > 0 || filters.q !== '';
    const years = options.years.map((year) => ({
        value: year,
        label: String(year),
    }));

    const fields = (
        values: Filters,
        onChange: (patch: Partial<Filters>) => void,
        prefix: string,
    ) => {
        const programs = options.studyPrograms.filter(
            (p) => values.major_id === null || p.major_id === values.major_id,
        );

        return (
            <>
                <Field
                    id={`${prefix}-major`}
                    label={t('directory.filters.major')}
                >
                    <Select
                        value={values.major_id ?? ''}
                        placeholder={t('directory.filters.all_majors')}
                        options={options.majors}
                        onChange={(e) =>
                            onChange({
                                major_id: toNumber(e.target.value),
                                study_program_id: null,
                            })
                        }
                    />
                </Field>
                <Field
                    id={`${prefix}-program`}
                    label={t('directory.filters.study_program')}
                >
                    <Select
                        value={values.study_program_id ?? ''}
                        placeholder={t('directory.filters.all_programs')}
                        options={programs}
                        onChange={(e) =>
                            onChange({
                                study_program_id: toNumber(e.target.value),
                            })
                        }
                    />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field
                        id={`${prefix}-entry`}
                        label={t('directory.filters.entry_year')}
                    >
                        <Select
                            value={values.entry_year ?? ''}
                            placeholder={t('directory.filters.any_year')}
                            options={years}
                            onChange={(e) =>
                                onChange({
                                    entry_year: toNumber(e.target.value),
                                })
                            }
                        />
                    </Field>
                    <Field
                        id={`${prefix}-graduation`}
                        label={t('directory.filters.graduation_year')}
                    >
                        <Select
                            value={values.graduation_year ?? ''}
                            placeholder={t('directory.filters.any_year')}
                            options={years}
                            onChange={(e) =>
                                onChange({
                                    graduation_year: toNumber(e.target.value),
                                })
                            }
                        />
                    </Field>
                </div>
                <Field
                    id={`${prefix}-city`}
                    label={t('directory.filters.city')}
                >
                    <TextInput
                        value={values.city}
                        placeholder={t('directory.filters.city_placeholder')}
                        onChange={(e) => onChange({ city: e.target.value })}
                        onBlur={
                            prefix === 'side' ? () => visit(values) : undefined
                        }
                        onKeyDown={(e) => {
                            if (prefix === 'side' && e.key === 'Enter') {
                                e.preventDefault();
                                visit(values);
                            }
                        }}
                    />
                </Field>
            </>
        );
    };

    const reset = () => {
        setQ('');
        setDraft(EMPTY);
        visit(EMPTY);
    };

    return (
        <>
            <SeoHead title={t('directory.title')} noindex />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title={t('directory.title')}
                    subtitle={t('directory.subtitle')}
                />

                <div className="flex gap-2">
                    <form
                        role="search"
                        className="flex flex-1 gap-2"
                        onSubmit={(event: FormEvent) => {
                            event.preventDefault();
                            visit({ ...filters, q: q.trim() });
                        }}
                    >
                        <div className="relative flex-1">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-body"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <TextInput
                                type="search"
                                value={q}
                                onChange={(event) => setQ(event.target.value)}
                                placeholder={t('directory.search')}
                                aria-label={t('directory.search')}
                                className="pl-10"
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="dark"
                            className="max-sm:hidden"
                        >
                            {t('directory.search_submit')}
                        </Button>
                    </form>
                    <Drawer
                        open={drawerOpen}
                        onOpenChange={(open) => {
                            setDraft(filters);
                            setDrawerOpen(open);
                        }}
                        side="bottom"
                        title={t('directory.filters.title')}
                        trigger={
                            <Button variant="outline" className="lg:hidden">
                                <SlidersHorizontal aria-hidden="true" />
                                {t('directory.filters.button')}
                                {active > 0 && ` (${active})`}
                            </Button>
                        }
                        footer={
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setDraft({ ...EMPTY, q: filters.q })
                                    }
                                >
                                    {t('directory.filters.reset')}
                                </Button>
                                <Button
                                    onClick={() => {
                                        visit({ ...draft, q: filters.q });
                                        setDrawerOpen(false);
                                    }}
                                >
                                    {t('directory.filters.apply')}
                                </Button>
                            </>
                        }
                    >
                        <div className="flex flex-col gap-4">
                            {fields(
                                draft,
                                (patch) =>
                                    setDraft((current) => ({
                                        ...current,
                                        ...patch,
                                    })),
                                'drawer',
                            )}
                        </div>
                    </Drawer>
                </div>

                <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
                    <aside
                        className="hidden flex-col gap-4 lg:flex"
                        aria-label={t('directory.filters.title')}
                    >
                        {fields(
                            draft,
                            (patch) => {
                                const next = { ...draft, ...patch };
                                setDraft(next);

                                if (!('city' in patch)) {
                                    visit({ ...next, q: filters.q });
                                }
                            },
                            'side',
                        )}
                        {filtered && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="self-start"
                                onClick={reset}
                            >
                                <X aria-hidden="true" />
                                {t('directory.filters.reset')}
                            </Button>
                        )}
                    </aside>

                    <div className="flex min-w-0 flex-col gap-6">
                        <p className="text-sm text-body" aria-live="polite">
                            {t('directory.count', {
                                count: String(alumni.total),
                            })}
                        </p>
                        {alumni.data.length > 0 ? (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {alumni.data.map((alumnus) => (
                                        <AlumniCard
                                            key={alumnus.username}
                                            alumnus={alumnus}
                                        />
                                    ))}
                                </div>
                                <Pagination paginator={alumni} />
                            </>
                        ) : (
                            <EmptyState
                                icon={UsersRound}
                                title={t('directory.empty_title')}
                                description={
                                    filtered
                                        ? t('directory.empty_filtered')
                                        : t('directory.empty_description')
                                }
                                action={
                                    filtered ? (
                                        <Button
                                            variant="outline"
                                            onClick={reset}
                                        >
                                            {t('directory.filters.reset')}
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
