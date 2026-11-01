import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { BadgeCheck, Ban, XCircle } from 'lucide-react';
import { useId, useState } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import admin from '@/routes/admin';

export type AlumniActionFlags = {
    can_verify: boolean;
    can_reject: boolean;
    can_revoke: boolean;
};

type Action = 'verify' | 'reject' | 'revoke';

/**
 * Manual verification buttons (Verifikasi / Tolak / Cabut), each confirmed
 * in a dialog with an optional note kept in the audit trail.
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
    const { t } = useLaravelReactI18n();
    const noteId = useId();
    const [action, setAction] = useState<Action | null>(null);
    const [note, setNote] = useState('');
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
            { note },
            {
                preserveScroll: true,
                onSuccess: () => onDone?.(),
                onFinish: () => {
                    setProcessing(false);
                    setAction(null);
                    setNote('');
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
                    {t('admin.alumni.verify')}
                </Button>
            )}
            {actions.can_reject && (
                <Button
                    variant="outline"
                    className="h-11 md:h-9"
                    onClick={() => setAction('reject')}
                >
                    <XCircle />
                    {t('admin.alumni.reject')}
                </Button>
            )}
            {actions.can_revoke && (
                <Button
                    variant="outline"
                    className="h-11 text-destructive md:h-9"
                    onClick={() => setAction('revoke')}
                >
                    <Ban />
                    {t('admin.alumni.revoke')}
                </Button>
            )}
            <ConfirmDialog
                open={action !== null}
                onOpenChange={(open) => !open && setAction(null)}
                title={action ? t(`admin.alumni.${action}_title`) : ''}
                description={
                    action
                        ? t(`admin.alumni.${action}_description`, {
                              name: userName,
                          })
                        : undefined
                }
                confirmLabel={action ? t(`admin.alumni.${action}`) : ''}
                destructive={action === 'revoke' || action === 'reject'}
                processing={processing}
                onConfirm={run}
            >
                <div className="grid gap-2">
                    <Label htmlFor={noteId}>{t('admin.alumni.note')}</Label>
                    <Textarea
                        id={noteId}
                        value={note}
                        maxLength={500}
                        rows={3}
                        onChange={(event) => setNote(event.target.value)}
                        placeholder={t('admin.alumni.note_placeholder')}
                    />
                </div>
            </ConfirmDialog>
        </div>
    );
}
