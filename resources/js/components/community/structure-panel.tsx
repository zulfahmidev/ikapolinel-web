import { Link, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    MoreHorizontal,
    Network,
    Pencil,
    Plus,
    Search,
    Trash2,
    UserPlus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { ConfirmModal } from '@/components/site/confirm-modal';
import {
    Dropdown,
    DropdownContent,
    DropdownItem,
    DropdownTrigger,
} from '@/components/site/dropdown';
import { EmptyState } from '@/components/site/empty-state';
import { Field } from '@/components/site/field';
import { IconButton } from '@/components/site/icon-button';
import { Modal, ModalClose } from '@/components/site/modal';
import { Select } from '@/components/site/select';
import { TextInput } from '@/components/site/text-input';
import { show as alumniShow } from '@/routes/alumni';
import positions from '@/routes/communities/positions';

/** Maximum nesting of positions (CommunityStructureService::MAX_DEPTH). */
const MAX_DEPTH = 3;

export type PositionHolder = {
    /** `community_position_holders` row id. */
    id: number;
    member_id: number;
    name: string;
    username: string;
    profile_photo_url: string | null;
    can_view_profile: boolean;
};

export type PositionData = {
    id: number;
    name: string;
    parent_id: number | null;
    holders: PositionHolder[];
    children: PositionData[];
};

type Person = Omit<PositionHolder, 'member_id'>;

/** True when the position or anything below it has a holder. */
function isFilled(position: PositionData): boolean {
    return position.holders.length > 0 || position.children.some(isFilled);
}

/** Levels in the branch starting at a position (1 without children). */
function height(position: PositionData): number {
    return 1 + Math.max(0, ...position.children.map(height));
}

/** Avatar and name, linking to the profile when the viewer may open it. */
function PersonIdentity({
    person,
    caption,
    linked = true,
}: {
    person: Person;
    caption?: string;
    /** Off inside pickers, where a click must not leave the page. */
    linked?: boolean;
}) {
    const content = (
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
                {caption && (
                    <span className="text-sm text-body">{caption}</span>
                )}
            </span>
        </>
    );

    return linked && person.can_view_profile ? (
        <Link
            href={alumniShow(person.username)}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-3 hover:underline"
        >
            {content}
        </Link>
    ) : (
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
            {content}
        </div>
    );
}

/**
 * Public view: one row per holder (name, position below it); people under
 * a position are indented. Empty positions are skipped and their children
 * move up a level.
 */
function PublicRows({ items }: { items: PositionData[] }): ReactNode {
    return items.filter(isFilled).map((position) => {
        if (position.holders.length === 0) {
            return <PublicRows key={position.id} items={position.children} />;
        }

        const below = position.children.some(isFilled);

        return (
            <li key={position.id} className="flex flex-col">
                <ul className="flex flex-col">
                    {position.holders.map((holder) => (
                        <li key={holder.id} className="py-1">
                            <PersonIdentity
                                person={holder}
                                caption={position.name}
                            />
                        </li>
                    ))}
                </ul>
                {below && (
                    <ul className="ml-5 flex flex-col border-l border-border pl-4 sm:ml-6 sm:pl-5">
                        <PublicRows items={position.children} />
                    </ul>
                )}
            </li>
        );
    });
}

type Props = {
    slug: string;
    structure: PositionData[];
    canManage: boolean;
};

/** "Struktur" tab: the board, and its management for community admins. */
export function StructurePanel({ slug, structure, canManage }: Props) {
    if (!canManage) {
        return structure.some(isFilled) ? (
            <ul className="flex flex-col" aria-label="Struktur pengurus">
                <PublicRows items={structure} />
            </ul>
        ) : (
            <EmptyState icon={Network} title="Struktur pengurus belum diisi" />
        );
    }

    return <StructureManager slug={slug} structure={structure} />;
}

type FormState =
    | { mode: 'create'; parentId: number | null }
    | { mode: 'edit'; position: PositionData };

function StructureManager({
    slug,
    structure,
}: {
    slug: string;
    structure: PositionData[];
}) {
    const [form, setForm] = useState<FormState | null>(null);
    const [deleting, setDeleting] = useState<PositionData | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [addingTo, setAddingTo] = useState<PositionData | null>(null);
    const [releasing, setReleasing] = useState<{
        position: PositionData;
        holder: PositionHolder;
    } | null>(null);

    const move = (position: PositionData, direction: 'up' | 'down') =>
        router.post(
            positions.move.url([slug, position.id]),
            { direction },
            { preserveScroll: true },
        );

    const renderLevel = (items: PositionData[], depth: number): ReactNode => (
        <ul className="flex flex-col gap-3">
            {items.map((position, index) => (
                <li key={position.id} className="flex flex-col gap-3">
                    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-background p-4">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="min-w-0 pt-2.5 font-bold break-words text-ink">
                                {position.name}
                            </h3>
                            <Dropdown>
                                <DropdownTrigger asChild>
                                    <IconButton
                                        icon={MoreHorizontal}
                                        label={`Aksi untuk ${position.name}`}
                                        variant="ghost"
                                    />
                                </DropdownTrigger>
                                <DropdownContent align="end">
                                    <DropdownItem
                                        onSelect={() =>
                                            setForm({ mode: 'edit', position })
                                        }
                                    >
                                        <Pencil aria-hidden="true" />
                                        Ubah
                                    </DropdownItem>
                                    {depth < MAX_DEPTH && (
                                        <DropdownItem
                                            onSelect={() =>
                                                setForm({
                                                    mode: 'create',
                                                    parentId: position.id,
                                                })
                                            }
                                        >
                                            <Plus aria-hidden="true" />
                                            Tambah bawahan
                                        </DropdownItem>
                                    )}
                                    {index > 0 && (
                                        <DropdownItem
                                            onSelect={() =>
                                                move(position, 'up')
                                            }
                                        >
                                            <ArrowUp aria-hidden="true" />
                                            Naikkan
                                        </DropdownItem>
                                    )}
                                    {index < items.length - 1 && (
                                        <DropdownItem
                                            onSelect={() =>
                                                move(position, 'down')
                                            }
                                        >
                                            <ArrowDown aria-hidden="true" />
                                            Turunkan
                                        </DropdownItem>
                                    )}
                                    <DropdownItem
                                        onSelect={() => {
                                            setDeleteError(null);
                                            setDeleting(position);
                                        }}
                                    >
                                        <Trash2 aria-hidden="true" />
                                        Hapus
                                    </DropdownItem>
                                </DropdownContent>
                            </Dropdown>
                        </div>
                        {position.holders.length === 0 ? (
                            <p className="text-sm text-body">Belum diisi</p>
                        ) : (
                            <ul className="flex flex-col divide-y divide-border">
                                {position.holders.map((holder) => (
                                    <li
                                        key={holder.id}
                                        className="flex min-w-0 items-center gap-2 py-1"
                                    >
                                        <PersonIdentity person={holder} />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                setReleasing({
                                                    position,
                                                    holder,
                                                })
                                            }
                                        >
                                            Lepas
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setAddingTo(position)}
                            >
                                <UserPlus aria-hidden="true" />
                                Tambah pengurus
                            </Button>
                        </div>
                    </div>
                    {position.children.length > 0 && (
                        <div className="ml-2 border-l border-border pl-3 sm:ml-4 sm:pl-5">
                            {renderLevel(position.children, depth + 1)}
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );

    return (
        <div className="flex flex-col gap-6">
            <div>
                <Button
                    variant="dark"
                    onClick={() => setForm({ mode: 'create', parentId: null })}
                >
                    <Plus aria-hidden="true" />
                    Tambah struktural
                </Button>
            </div>
            {structure.length === 0 ? (
                <EmptyState
                    icon={Network}
                    title="Belum ada struktur pengurus"
                    description="Tambahkan struktural seperti Ketua Umum, lalu isi dengan anggota komunitas."
                />
            ) : (
                renderLevel(structure, 1)
            )}

            {form && (
                <PositionForm
                    key={form.mode === 'edit' ? form.position.id : 'create'}
                    slug={slug}
                    structure={structure}
                    state={form}
                    onClose={() => setForm(null)}
                />
            )}
            {addingTo && (
                <HolderPicker
                    slug={slug}
                    position={addingTo}
                    onClose={() => setAddingTo(null)}
                />
            )}
            <ConfirmModal
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
                title="Hapus struktural ini?"
                message={
                    deleting && deleting.holders.length > 0
                        ? `"${deleting.name}" akan dihapus dan ${deleting.holders.length.toLocaleString('id-ID')} pengurusnya dilepas dari jabatan ini.`
                        : `"${deleting?.name ?? ''}" akan dihapus.`
                }
                confirmLabel="Hapus"
                variant="danger"
                processing={processing}
                onConfirm={() =>
                    deleting &&
                    router.delete(positions.destroy.url([slug, deleting.id]), {
                        preserveScroll: true,
                        onStart: () => setProcessing(true),
                        onSuccess: () => setDeleting(null),
                        onError: (errors) =>
                            setDeleteError(
                                errors.position ?? 'Struktural gagal dihapus.',
                            ),
                        onFinish: () => setProcessing(false),
                    })
                }
            >
                {deleteError && (
                    <p className="text-sm text-destructive" role="alert">
                        {deleteError}
                    </p>
                )}
            </ConfirmModal>
            <ConfirmModal
                open={releasing !== null}
                onOpenChange={(open) => !open && setReleasing(null)}
                title="Lepas pengurus?"
                message={`${releasing?.holder.name ?? ''} tidak lagi menjabat sebagai ${releasing?.position.name ?? ''}. Ia tetap menjadi anggota komunitas.`}
                confirmLabel="Lepas"
                variant="danger"
                processing={processing}
                onConfirm={() =>
                    releasing &&
                    router.delete(
                        positions.holders.destroy.url([
                            slug,
                            releasing.position.id,
                            releasing.holder.id,
                        ]),
                        {
                            preserveScroll: true,
                            onStart: () => setProcessing(true),
                            onFinish: () => {
                                setProcessing(false);
                                setReleasing(null);
                            },
                        },
                    )
                }
            />
        </div>
    );
}

/**
 * Parent options for a position: every position except itself and its
 * branch, as long as the branch still fits within MAX_DEPTH levels.
 */
function parentOptions(structure: PositionData[], editing?: PositionData) {
    const branchHeight = editing ? height(editing) : 1;
    const options: { value: number; label: string }[] = [];
    const walk = (items: PositionData[], depth: number) => {
        for (const position of items) {
            if (position.id === editing?.id) {
                continue;
            }
            if (depth + branchHeight <= MAX_DEPTH) {
                options.push({
                    value: position.id,
                    label: `${'   '.repeat(depth - 1)}${position.name}`,
                });
            }
            walk(position.children, depth + 1);
        }
    };
    walk(structure, 1);

    return options;
}

function PositionForm({
    slug,
    structure,
    state,
    onClose,
}: {
    slug: string;
    structure: PositionData[];
    state: FormState;
    onClose: () => void;
}) {
    const editing = state.mode === 'edit' ? state.position : undefined;
    const [name, setName] = useState(editing?.name ?? '');
    const [parentId, setParentId] = useState<string>(
        String(
            (editing
                ? editing.parent_id
                : state.mode === 'create' && state.parentId) ?? '',
        ),
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const data = {
            name,
            parent_id: parentId === '' ? null : Number(parentId),
        };
        const options = {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onSuccess: onClose,
            onError: setErrors,
            onFinish: () => setProcessing(false),
        };
        if (editing) {
            router.put(positions.update.url([slug, editing.id]), data, options);
        } else {
            router.post(positions.store.url(slug), data, options);
        }
    };

    return (
        <Modal
            open
            onOpenChange={(open) => !open && onClose()}
            title={editing ? 'Ubah struktural' : 'Tambah struktural'}
            footer={
                <>
                    <ModalClose asChild>
                        <Button variant="outline" disabled={processing}>
                            Batal
                        </Button>
                    </ModalClose>
                    <Button
                        type="submit"
                        form="community-position-form"
                        loading={processing}
                    >
                        Simpan
                    </Button>
                </>
            }
        >
            <form
                id="community-position-form"
                onSubmit={submit}
                className="flex flex-col gap-5"
            >
                <Field
                    id="community-position-name"
                    label="Nama struktural"
                    hint="Misalnya Ketua Umum, Kabid Humas, atau Anggota Bidang Humas."
                    error={errors.name}
                    required
                >
                    <TextInput
                        value={name}
                        maxLength={100}
                        onChange={(event) => setName(event.target.value)}
                        autoFocus
                    />
                </Field>
                <Field
                    id="community-position-parent"
                    label="Atasan"
                    hint={`Struktur maksimal ${MAX_DEPTH} tingkat.`}
                    error={errors.parent_id}
                >
                    <Select
                        value={parentId}
                        placeholder="Tanpa atasan"
                        options={parentOptions(structure, editing)}
                        onChange={(event) => setParentId(event.target.value)}
                    />
                </Field>
            </form>
        </Modal>
    );
}

type SearchResult = Person;

/** Modal to place an active member in a position. */
function HolderPicker({
    slug,
    position,
    onClose,
}: {
    slug: string;
    position: PositionData;
    onClose: () => void;
}) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [searching, setSearching] = useState(false);
    const [searchFailed, setSearchFailed] = useState(false);
    const [busy, setBusy] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const holding = new Set(position.holders.map((h) => h.member_id));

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
            fetch(positions.memberSearch.url(slug, { query: { q: term } }), {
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
                .catch((caught: unknown) => {
                    if (controller.signal.aborted) {
                        return;
                    }
                    console.error(caught);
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

    const pick = (person: SearchResult) =>
        router.post(
            positions.holders.store.url([slug, position.id]),
            { member_id: person.id },
            {
                preserveScroll: true,
                onStart: () => {
                    setBusy(person.id);
                    setError(null);
                },
                onSuccess: onClose,
                onError: (errors) =>
                    setError(errors.member_id ?? 'Pengurus gagal ditambahkan.'),
                onFinish: () => setBusy(null),
            },
        );

    return (
        <Modal
            open
            onOpenChange={(open) => !open && onClose()}
            title="Tambah pengurus"
            description={position.name}
        >
            <div className="flex flex-col gap-4">
                <Field
                    id="community-position-member-search"
                    label="Anggota"
                    hint="Cari nama anggota aktif komunitas ini."
                    error={error ?? undefined}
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
                            autoFocus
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
                                <li
                                    key={person.id}
                                    className="flex min-w-0 items-center gap-2 py-2"
                                >
                                    <PersonIdentity
                                        person={person}
                                        linked={false}
                                    />
                                    {holding.has(person.id) ? (
                                        <span className="shrink-0 text-sm text-body">
                                            Sudah menjabat
                                        </span>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="dark"
                                            loading={busy === person.id}
                                            onClick={() => pick(person)}
                                        >
                                            Pilih
                                        </Button>
                                    )}
                                </li>
                            ))
                        )}
                    </ul>
                )}
            </div>
        </Modal>
    );
}
