import { router } from '@inertiajs/react';
import { Clock, LogOut, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/site/button';
import { ConfirmModal } from '@/components/site/confirm-modal';
import { join, leave } from '@/routes/communities';

export type Membership = {
    status: 'active' | 'pending';
    role: 'member' | 'admin';
} | null;

type Props = {
    slug: string;
    joinMode: 'open' | 'approval';
    membership: Membership;
    canJoin: boolean;
};

/**
 * Join / apply / cancel / leave control in the community page header.
 * Hidden for guests and users who may not join.
 */
export function JoinButton({ slug, joinMode, membership, canJoin }: Props) {
    const [processing, setProcessing] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const send = (action: 'join' | 'leave') => {
        const route = action === 'join' ? join(slug) : leave(slug);
        router.visit(route.url, {
            method: route.method,
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setConfirmOpen(false);
            },
        });
    };

    if (membership === null) {
        if (!canJoin) {
            return null;
        }

        return (
            <Button loading={processing} onClick={() => send('join')}>
                <UserPlus aria-hidden="true" />
                {joinMode === 'approval' ? 'Ajukan gabung' : 'Gabung'}
            </Button>
        );
    }

    const pending = membership.status === 'pending';

    return (
        <div className="flex flex-wrap items-center gap-3">
            {pending && (
                <span className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-body">
                    <Clock className="size-5" aria-hidden="true" />
                    Menunggu persetujuan
                </span>
            )}
            <ConfirmModal
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                trigger={
                    <Button variant="outline">
                        {!pending && <LogOut aria-hidden="true" />}
                        {pending ? 'Batalkan permintaan' : 'Keluar'}
                    </Button>
                }
                title={
                    pending
                        ? 'Batalkan permintaan bergabung?'
                        : 'Keluar dari komunitas?'
                }
                message={
                    pending
                        ? 'Permintaan Anda akan dihapus. Anda bisa mengajukan lagi nanti.'
                        : 'Anda tidak lagi menjadi anggota komunitas ini. Anda bisa bergabung lagi nanti.'
                }
                confirmLabel={pending ? 'Batalkan permintaan' : 'Keluar'}
                cancelLabel="Kembali"
                variant="danger"
                processing={processing}
                onConfirm={() => send('leave')}
            />
        </div>
    );
}
