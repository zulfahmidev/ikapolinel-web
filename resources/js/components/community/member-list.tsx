import { Link, router } from '@inertiajs/react';
import { Users } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { ConfirmModal } from '@/components/site/confirm-modal';
import { EmptyState } from '@/components/site/empty-state';
import { Pagination } from '@/components/site/pagination';
import { show as alumniShow } from '@/routes/alumni';
import { destroy as removeMember } from '@/routes/communities/members';
import type { Paginated } from '@/types';
import { formatDate } from '@/lib/utils';

export type MemberData = {
    /** `community_members` row id. */
    id: number;
    name: string;
    username: string;
    profile_photo_url: string | null;
    can_view_profile: boolean;
    /** Only sent to the community's admins. */
    joined_at?: string | null;
};

type Props = {
    slug: string;
    members: Paginated<MemberData>;
    /** Total active members, including ones hidden from this viewer. */
    total: number;
    canManage: boolean;
    isGuest: boolean;
};

/** "Anggota" tab: one list of active members; admins may remove members. */
export function MemberList({
    slug,
    members,
    total,
    canManage,
    isGuest,
}: Props) {
    const [removing, setRemoving] = useState<MemberData | null>(null);
    const [processing, setProcessing] = useState(false);

    if (members.data.length === 0) {
        return (
            <EmptyState
                icon={Users}
                title={
                    total === 0
                        ? 'Komunitas ini belum punya anggota'
                        : `${total.toLocaleString('id-ID')} anggota`
                }
                description={
                    total > 0
                        ? isGuest
                            ? 'Masuk sebagai alumni terverifikasi untuk melihat daftar anggota.'
                            : 'Daftar anggota hanya dapat dilihat oleh alumni terverifikasi.'
                        : undefined
                }
            />
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {members.data.map((member) => {
                    const identity = (
                        <>
                            <Avatar
                                src={member.profile_photo_url}
                                name={member.name}
                                size="md"
                            />
                            <span className="flex min-w-0 flex-col">
                                <span className="truncate font-semibold text-ink">
                                    {member.name}
                                </span>
                                {member.joined_at && (
                                    <span className="text-sm text-body">
                                        Bergabung {formatDate(member.joined_at)}
                                    </span>
                                )}
                            </span>
                        </>
                    );

                    return (
                        <li
                            key={member.id}
                            className="flex min-w-0 items-center gap-3 rounded-xl border border-border p-3"
                        >
                            {member.can_view_profile ? (
                                <Link
                                    href={alumniShow(member.username)}
                                    className="flex min-h-11 min-w-0 flex-1 items-center gap-3 hover:underline"
                                >
                                    {identity}
                                </Link>
                            ) : (
                                <div className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
                                    {identity}
                                </div>
                            )}
                            {canManage && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setRemoving(member)}
                                >
                                    Keluarkan
                                </Button>
                            )}
                        </li>
                    );
                })}
            </ul>
            <Pagination paginator={members} />
            {canManage && (
                <ConfirmModal
                    open={removing !== null}
                    onOpenChange={(open) => !open && setRemoving(null)}
                    title="Keluarkan anggota?"
                    message={`${removing?.name ?? ''} akan dikeluarkan dari komunitas ini. Ia bisa bergabung lagi nanti.`}
                    confirmLabel="Keluarkan"
                    variant="danger"
                    processing={processing}
                    onConfirm={() =>
                        removing &&
                        router.delete(removeMember.url([slug, removing.id]), {
                            preserveScroll: true,
                            onStart: () => setProcessing(true),
                            onFinish: () => {
                                setProcessing(false);
                                setRemoving(null);
                            },
                        })
                    }
                />
            )}
        </div>
    );
}
