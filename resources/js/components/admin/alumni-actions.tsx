import { router } from '@inertiajs/react';
import { BadgeCheck, Ban, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Button } from '@/components/ui/button';
import admin from '@/routes/admin';

export type AlumniActionFlags = {
    can_verify: boolean;
    can_reject: boolean;
    can_revoke: boolean;
};

type Action = 'verify' | 'reject' | 'revoke';

const dialog: Record<
    Action,
    { title: string; description: (name: string) => string; confirm: string }
> = {
    verify: {
        title: 'Verifikasi sebagai alumni?',
        description: (name) =>
            `${name} akan menjadi alumni terverifikasi. Permintaan rekomendasi yang belum direspons dibatalkan.`,
        confirm: 'Verifikasi',
    },
    reject: {
        title: 'Tolak pengajuan?',
        description: (name) =>
            `Pengajuan ${name} ditolak dan permintaan yang belum direspons dibatalkan. Pengguna dapat mengajukan ulang.`,
        confirm: 'Tolak',
    },
    revoke: {
        title: 'Cabut status alumni?',
        description: (name) =>
            `${name} tidak lagi menjadi alumni terverifikasi. Permintaan rekomendasi yang menunggu jawabannya dibatalkan.`,
        confirm: 'Cabut status alumni',
    },
};

/**
 * Manual verification buttons (Verifikasi / Tolak / Cabut), each confirmed
 * in a dialog.
 */
export function AlumniActions({
    userId,
    userName,
    actions,
    onDone,
}: {
    userId: number;
    userName: string;
    actions: AlumniActionFlags;
    onDone?: () => void;
}) {
    const [action, setAction] = useState<Action | null>(null);
    const [processing, setProcessing] = useState(false);

    const urls: Record<Action, string> = {
        verify: admin.users.verify.url(userId),
        reject: admin.users.reject.url(userId),
        revoke: admin.users.revoke.url(userId),
    };

    const run = () => {
        if (!action) {
            return;
        }

        setProcessing(true);
        router.post(
            urls[action],
            {},
            {
                preserveScroll: true,
                onSuccess: () => onDone?.(),
                onFinish: () => {
                    setProcessing(false);
                    setAction(null);
                },
            },
        );
    };

    if (!actions.can_verify && !actions.can_reject && !actions.can_revoke) {
        return null;
    }

    return (
        <div className="flex flex-wrap gap-2">
            {actions.can_verify && (
                <Button
                    className="h-11 md:h-9"
                    onClick={() => setAction('verify')}
                >
                    <BadgeCheck />
                    Verifikasi
                </Button>
            )}
            {actions.can_reject && (
                <Button
                    variant="outline"
                    className="h-11 md:h-9"
                    onClick={() => setAction('reject')}
                >
                    <XCircle />
                    Tolak
                </Button>
            )}
            {actions.can_revoke && (
                <Button
                    variant="outline"
                    className="h-11 text-destructive md:h-9"
                    onClick={() => setAction('revoke')}
                >
                    <Ban />
                    Cabut status alumni
                </Button>
            )}
            <ConfirmDialog
                open={action !== null}
                onOpenChange={(open) => !open && setAction(null)}
                title={action ? dialog[action].title : ''}
                description={
                    action ? dialog[action].description(userName) : undefined
                }
                confirmLabel={action ? dialog[action].confirm : ''}
                destructive={action === 'revoke' || action === 'reject'}
                processing={processing}
                onConfirm={run}
            />
        </div>
    );
}
