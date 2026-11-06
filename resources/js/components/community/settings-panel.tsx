import { Link, router, useForm } from '@inertiajs/react';
import {
    Search,
    ShieldCheck,
    SlidersHorizontal,
    UserCheck,
    UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
    ProfileForm,
    type CommunityProfileData,
} from '@/components/community/profile-form';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { ConfirmModal } from '@/components/site/confirm-modal';
import { Field } from '@/components/site/field';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { show as alumniShow } from '@/routes/alumni';
import { show as communityShow } from '@/routes/communities';
import admins from '@/routes/communities/admins';
import members from '@/routes/communities/members';
import settings from '@/routes/communities/settings';
import { cn, formatDate } from '@/lib/utils';

export type ManagePerson = {
    /** `community_members` row id. */
    id: number;
    name: string;
    username: string;
    profile_photo_url: string | null;
    /** False when the viewer's profile link would 404 (e.g. alumni status revoked). */
    can_view_profile: boolean;
    since: string | null;
};

export type ManageData = {
    join_mode: 'open' | 'approval';
    requests: ManagePerson[];
    admins: ManagePerson[];
    profile: CommunityProfileData;
    social_networks: string[];
};

type SearchResult = Omit<ManagePerson, 'since'>;

const JOIN_MODES = [
    { value: 'open', label: 'Langsung bergabung' },
    { value: 'approval', label: 'Dengan persetujuan admin' },
];

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <Card className="flex min-w-0 flex-col gap-5 p-5 md:p-6">
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-bold text-ink">{title}</h2>
                {description && (
                    <p className="text-sm text-body">{description}</p>
                )}
            </div>
            {children}
        </Card>
    );
}

function PersonRow({
    person,
    meta,
    children,
}: {
    person: SearchResult;
    meta?: string;
    children?: ReactNode;
}) {
    const identity = (
        <>
            <Avatar
                src={person.profile_photo_url}
                name={person.name}
                size="sm"
            />
            <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold text-ink">
                    {person.name}
                </span>
                {meta && <span className="text-sm text-body">{meta}</span>}
            </span>
        </>
    );
    const rowClasses = 'flex min-h-11 min-w-0 flex-1 items-center gap-3';

    return (
        <li className="flex min-w-0 flex-col gap-3 py-3 sm:flex-row sm:items-center">
            {person.can_view_profile ? (
                <Link
                    href={alumniShow(person.username)}
                    className={`${rowClasses} hover:underline`}
                >
                    {identity}
                </Link>
            ) : (
                <div className={rowClasses}>{identity}</div>
            )}
            {children && <div className="flex shrink-0 gap-2">{children}</div>}
        </li>
    );
}

function JoinModeForm({ slug, value }: { slug: string; value: string }) {
    const form = useForm({ join_mode: value });

    return (
        <Section
            title="Cara bergabung"
            description="Atur apakah alumni langsung menjadi anggota atau perlu persetujuan admin."
        >
            <form
                className="flex flex-col gap-4 sm:flex-row sm:items-end"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put(settings.joinMode.url(slug), {
                        preserveScroll: true,
                        // The saved value becomes the new baseline.
                        onSuccess: () => form.setDefaults(),
                    });
                }}
            >
                <Field
                    id="community-join-mode"
                    label="Cara bergabung"
                    error={form.errors.join_mode}
                    className="flex-1"
                >
                    <Select
                        options={JOIN_MODES}
                        value={form.data.join_mode}
                        onChange={(event) =>
                            form.setData('join_mode', event.target.value)
                        }
                    />
                </Field>
                <Button
                    type="submit"
                    variant="dark"
                    loading={form.processing}
                    disabled={!form.isDirty}
                >
                    Simpan
                </Button>
            </form>
        </Section>
    );
}

function RequestsList({
    slug,
    requests,
}: {
    slug: string;
    requests: ManagePerson[];
}) {
    const [busy, setBusy] = useState<number | null>(null);

    const act = (id: number, action: 'approve' | 'reject') => {
        const route =
            action === 'approve'
                ? members.approve([slug, id])
                : members.reject([slug, id]);
        router.visit(route.url, {
            method: route.method,
            preserveScroll: true,
            onStart: () => setBusy(id),
            onFinish: () => setBusy(null),
        });
    };

    return (
        <Section
            title="Permintaan bergabung"
            description="Alumni yang mengajukan diri untuk bergabung."
        >
            {requests.length === 0 ? (
                <p className="text-body">
                    Tidak ada permintaan bergabung yang menunggu.
                </p>
            ) : (
                <ul className="divide-y divide-border">
                    {requests.map((person) => (
                        <PersonRow
                            key={person.id}
                            person={person}
                            meta={
                                person.since
                                    ? `Mengajukan ${formatDate(person.since)}`
                                    : undefined
                            }
                        >
                            <Button
                                size="sm"
                                variant="dark"
                                loading={busy === person.id}
                                onClick={() => act(person.id, 'approve')}
                            >
                                <UserCheck aria-hidden="true" />
                                Setujui
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={busy === person.id}
                                onClick={() => act(person.id, 'reject')}
                            >
                                Tolak
                            </Button>
                        </PersonRow>
                    ))}
                </ul>
            )}
        </Section>
    );
}

function AdminsManager({
    slug,
    current,
}: {
    slug: string;
    current: ManagePerson[];
}) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchFailed, setSearchFailed] = useState(false);
    const [busy, setBusy] = useState<number | null>(null);
    const [revoking, setRevoking] = useState<ManagePerson | null>(null);

    useEffect(() => {
        const term = query.trim();
        setSearchFailed(false);
        if (term === '') {
            setResults([]);
            setSearching(false);
            return;
        }
        setSearching(true);
        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            fetch(members.search.url(slug, { query: { q: term } }), {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            })
                .then((response) => {
                    if (!response.ok) {
                        throw new Error(String(response.status));
                    }
                    return response.json();
                })
                .then((data: SearchResult[]) => {
                    setResults(data);
                    setSearching(false);
                })
                .catch((error: unknown) => {
                    if (controller.signal.aborted) {
                        return;
                    }
                    console.error(error);
                    setResults([]);
                    setSearchFailed(true);
                    setSearching(false);
                });
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query, slug]);

    const promote = (person: SearchResult) =>
        router.post(
            admins.store.url(slug),
            { member_id: person.id },
            {
                preserveScroll: true,
                onStart: () => setBusy(person.id),
                onFinish: () => setBusy(null),
                onSuccess: () => {
                    setQuery('');
                    setResults([]);
                },
            },
        );

    return (
        <Section
            title="Admin"
            description="Admin dapat mengelola anggota, profil, berita, dan acara komunitas ini."
        >
            {current.length === 0 ? (
                <p className="text-body">Komunitas ini belum punya admin.</p>
            ) : (
                <ul className="divide-y divide-border">
                    {current.map((person) => (
                        <PersonRow key={person.id} person={person}>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setRevoking(person)}
                            >
                                Cabut admin
                            </Button>
                        </PersonRow>
                    ))}
                </ul>
            )}
            <Field
                id="community-admin-search"
                label="Tambah admin"
                hint="Cari nama anggota komunitas ini."
            >
                <div className="relative">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-body"
                        aria-hidden="true"
                    />
                    <TextInput
                        type="search"
                        className="pl-10"
                        placeholder="Cari nama anggota"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </div>
            </Field>
            {query.trim() !== '' && (
                <ul
                    className="divide-y divide-border"
                    aria-label="Hasil pencarian anggota"
                >
                    {searching ? (
                        <li className="py-3 text-body" aria-live="polite">
                            Mencari…
                        </li>
                    ) : searchFailed ? (
                        <li className="py-3 text-destructive" role="alert">
                            Pencarian gagal. Coba lagi.
                        </li>
                    ) : results.length === 0 ? (
                        <li className="py-3 text-body">
                            Tidak ada anggota yang cocok.
                        </li>
                    ) : (
                        results.map((person) => (
                            <PersonRow key={person.id} person={person}>
                                <Button
                                    size="sm"
                                    variant="dark"
                                    loading={busy === person.id}
                                    onClick={() => promote(person)}
                                >
                                    <ShieldCheck aria-hidden="true" />
                                    Jadikan admin
                                </Button>
                            </PersonRow>
                        ))
                    )}
                </ul>
            )}
            <ConfirmModal
                open={revoking !== null}
                onOpenChange={(open) => !open && setRevoking(null)}
                title="Cabut peran admin?"
                message={`${revoking?.name ?? ''} tetap menjadi anggota, tetapi tidak lagi dapat mengelola komunitas ini.`}
                confirmLabel="Cabut admin"
                variant="danger"
                processing={revoking !== null && busy === revoking.id}
                onConfirm={() =>
                    revoking &&
                    router.delete(admins.destroy.url([slug, revoking.id]), {
                        preserveScroll: true,
                        onStart: () => setBusy(revoking.id),
                        onFinish: () => {
                            setBusy(null);
                            setRevoking(null);
                        },
                    })
                }
            />
        </Section>
    );
}

export type SettingsSection = 'general' | 'requests' | 'admins';

const SECTIONS: {
    value: SettingsSection;
    title: string;
    /** Label below `lg`, where the list scrolls sideways. */
    short?: string;
    icon: LucideIcon;
}[] = [
    { value: 'general', title: 'Umum', icon: SlidersHorizontal },
    {
        value: 'requests',
        title: 'Permintaan bergabung',
        short: 'Permintaan',
        icon: UserPlus,
    },
    { value: 'admins', title: 'Admin', icon: ShieldCheck },
];

/**
 * "Pengaturan" tab, shown only to admins of the community. Split into
 * Umum / Permintaan bergabung / Admin: a vertical list beside the content
 * from `lg`, scrolling tabs above it on smaller screens. The open part is
 * kept in the URL (`?tab=settings&section=…`).
 */
export function SettingsPanel({
    slug,
    manage,
    section,
}: {
    slug: string;
    manage: ManageData;
    section: SettingsSection;
}) {
    const [active, setActive] = useState<SettingsSection>(section);
    const listRef = useRef<HTMLUListElement>(null);

    // Keep the open part visible in the sideways-scrolling list on phones.
    useEffect(() => {
        const list = listRef.current;
        const item = list?.querySelector<HTMLElement>('[aria-current="true"]');
        if (list && item && list.scrollWidth > list.clientWidth) {
            list.scrollLeft = item.offsetLeft - list.offsetLeft - 16;
        }
    }, [active]);
    const counts: Partial<Record<SettingsSection, number>> = {
        requests: manage.requests.length,
        admins: manage.admins.length,
    };

    const open = (next: SettingsSection) => {
        setActive(next);
        router.get(
            communityShow.url(slug),
            next === 'general'
                ? { tab: 'settings' }
                : { tab: 'settings', section: next },
            {
                only: ['settingsSection'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
            <nav aria-label="Bagian pengaturan" className="min-w-0">
                <ul
                    ref={listRef}
                    className="-mx-4 flex overflow-x-auto overflow-y-hidden px-4 shadow-[inset_0_-1px_0_var(--color-border)] md:mx-0 md:px-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:shadow-none"
                >
                    {SECTIONS.map((item) => {
                        const selected = item.value === active;
                        const Icon = item.icon;
                        const count = counts[item.value];

                        return (
                            <li key={item.value} className="shrink-0">
                                <button
                                    type="button"
                                    aria-current={selected ? 'true' : undefined}
                                    onClick={() => open(item.value)}
                                    className={cn(
                                        'flex min-h-11 w-full items-center gap-3 border-b-2 px-4 text-left font-semibold whitespace-nowrap transition-colors duration-150 lg:rounded-lg lg:border-b-0 lg:border-l-4 lg:px-3',
                                        selected
                                            ? 'border-primary text-ink lg:bg-surface'
                                            : 'border-transparent text-body hover:text-ink lg:hover:bg-surface',
                                    )}
                                >
                                    <Icon
                                        className="hidden size-5 lg:block"
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                    <span className="lg:flex-1">
                                        {item.short ? (
                                            <>
                                                <span className="lg:hidden">
                                                    {item.short}
                                                </span>
                                                <span className="hidden lg:inline">
                                                    {item.title}
                                                </span>
                                            </>
                                        ) : (
                                            item.title
                                        )}
                                    </span>
                                    {count !== undefined && (
                                        <span className="text-sm font-normal text-body">
                                            ({count.toLocaleString('id-ID')})
                                        </span>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </nav>
            <div className="flex min-w-0 flex-col gap-6">
                {active === 'general' && (
                    <>
                        <ProfileForm
                            slug={slug}
                            profile={manage.profile}
                            socialNetworks={manage.social_networks}
                            wrapper={Section}
                        />
                        <JoinModeForm slug={slug} value={manage.join_mode} />
                    </>
                )}
                {active === 'requests' && (
                    <RequestsList slug={slug} requests={manage.requests} />
                )}
                {active === 'admins' && (
                    <AdminsManager slug={slug} current={manage.admins} />
                )}
            </div>
        </div>
    );
}
