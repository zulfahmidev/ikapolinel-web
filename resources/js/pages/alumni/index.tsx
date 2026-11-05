import { router } from '@inertiajs/react';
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
                <Field id={`${prefix}-major`} label="Jurusan">
                    <Select
                        value={values.major_id ?? ''}
                        placeholder="Semua jurusan"
                        options={options.majors}
                        onChange={(e) =>
                            onChange({
                                major_id: toNumber(e.target.value),
                                study_program_id: null,
                            })
                        }
                    />
                </Field>
                <Field id={`${prefix}-program`} label="Program studi">
                    <Select
                        value={values.study_program_id ?? ''}
                        placeholder="Semua program studi"
                        options={programs}
                        onChange={(e) =>
                            onChange({
                                study_program_id: toNumber(e.target.value),
                            })
                        }
                    />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field id={`${prefix}-entry`} label="Tahun masuk">
                        <Select
                            value={values.entry_year ?? ''}
                            placeholder="Semua"
                            options={years}
                            onChange={(e) =>
                                onChange({
                                    entry_year: toNumber(e.target.value),
                                })
                            }
                        />
                    </Field>
                    <Field id={`${prefix}-graduation`} label="Tahun lulus">
                        <Select
                            value={values.graduation_year ?? ''}
                            placeholder="Semua"
                            options={years}
                            onChange={(e) =>
                                onChange({
                                    graduation_year: toNumber(e.target.value),
                                })
                            }
                        />
                    </Field>
                </div>
                <Field id={`${prefix}-city`} label="Domisili">
                    <TextInput
                        value={values.city}
                        placeholder="Mis. Lhokseumawe"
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
            <SeoHead title="Direktori Alumni" noindex />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title="Direktori Alumni"
                    subtitle="Temukan dan terhubung kembali dengan sesama alumni terverifikasi."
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
                                placeholder="Cari nama, perusahaan, atau keahlian"
                                aria-label="Cari nama, perusahaan, atau keahlian"
                                className="pl-10"
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="dark"
                            className="max-sm:hidden"
                        >
                            Cari
                        </Button>
                    </form>
                    <Drawer
                        open={drawerOpen}
                        onOpenChange={(open) => {
                            setDraft(filters);
                            setDrawerOpen(open);
                        }}
                        side="bottom"
                        title="Filter alumni"
                        trigger={
                            <Button variant="outline" className="lg:hidden">
                                <SlidersHorizontal aria-hidden="true" />
                                Filter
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
                                    Hapus filter
                                </Button>
                                <Button
                                    onClick={() => {
                                        visit({ ...draft, q: filters.q });
                                        setDrawerOpen(false);
                                    }}
                                >
                                    Tampilkan hasil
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
                        aria-label="Filter alumni"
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
                                Hapus filter
                            </Button>
                        )}
                    </aside>

                    <div className="flex min-w-0 flex-col gap-6">
                        <p className="text-sm text-body" aria-live="polite">
                            {String(alumni.total)} alumni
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
                                title="Alumni tidak ditemukan"
                                description={
                                    filtered
                                        ? 'Tidak ada alumni yang cocok dengan filter atau pencarian Anda.'
                                        : 'Belum ada alumni yang tampil di direktori.'
                                }
                                action={
                                    filtered ? (
                                        <Button
                                            variant="outline"
                                            onClick={reset}
                                        >
                                            Hapus filter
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
