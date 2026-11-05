import { router } from '@inertiajs/react';
import { UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/site/button';
import { CommunityCard } from '@/components/site/community-card';
import { Container } from '@/components/site/container';
import { EmptyState } from '@/components/site/empty-state';
import { Pagination } from '@/components/site/pagination';
import { SectionHeading } from '@/components/site/section-heading';
import { SearchToolbar } from '@/components/site/search-toolbar';
import { Select } from '@/components/site/select';
import { SeoHead } from '@/components/site/seo-head';
import { index as communitiesIndex } from '@/routes/communities';
import type { CommunityCardData, Option, Paginated } from '@/types';

type Filters = { category: string; search: string };

type Props = {
    communities: Paginated<CommunityCardData>;
    categories: Option[];
    filters: Filters;
};

function visit(filters: Filters) {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ''),
    );

    router.get(communitiesIndex.url(), query, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
}

export default function CommunitiesIndex({
    communities,
    categories,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const filtered = Object.values(filters).some((value) => value !== '');

    return (
        <>
            <SeoHead
                title="Komunitas"
                description="Wadah alumni PNL untuk tetap terhubung sesuai minat, jurusan, dan daerah."
            />
            <Container className="flex flex-col gap-8 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title="Komunitas"
                    subtitle="Wadah alumni PNL untuk tetap terhubung sesuai minat, jurusan, dan daerah."
                />

                <SearchToolbar
                    value={search}
                    onChange={setSearch}
                    onSubmit={(value) => visit({ ...filters, search: value })}
                    placeholder="Cari nama komunitas"
                    submitLabel="Cari"
                    filtersClassName="lg:w-72"
                >
                    <Select
                        aria-label="Kategori komunitas"
                        value={filters.category}
                        placeholder="Semua kategori"
                        options={categories}
                        onChange={(event) =>
                            visit({
                                ...filters,
                                category: event.target.value,
                            })
                        }
                    />
                </SearchToolbar>

                {filtered && (
                    <div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearch('');
                                visit({ category: '', search: '' });
                            }}
                        >
                            <X aria-hidden="true" />
                            Hapus filter
                        </Button>
                    </div>
                )}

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
                ) : filtered ? (
                    <EmptyState
                        icon={UsersRound}
                        title="Tidak ada komunitas yang cocok"
                        description="Coba kata kunci atau kategori lain."
                    />
                ) : (
                    <EmptyState
                        icon={UsersRound}
                        title="Belum ada komunitas"
                        description="Komunitas akan tampil di sini setelah dibuat oleh admin."
                    />
                )}
            </Container>
        </>
    );
}
