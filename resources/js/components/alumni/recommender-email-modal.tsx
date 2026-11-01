import { router } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useEffect, useRef, useState } from 'react';
import { RecommenderEmailChip } from '@/components/alumni/recommender-email-chip';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { EmailChipInput } from '@/components/site/email-chip-input';
import type { EmailChip } from '@/components/site/email-chip-input';
import { Field } from '@/components/site/field';
import { Modal, ModalClose } from '@/components/site/modal';
import { postJson } from '@/lib/http';
import verification from '@/routes/alumni-verification';
import type { RecommenderPreview } from '@/types';

type CheckResult = {
    valid: boolean;
    reason?: 'not_alumni' | 'self' | 'not_eligible';
    preview?: RecommenderPreview;
    message?: string;
};

type Entry = {
    email: string;
    state: 'checking' | 'valid' | 'invalid';
    preview?: RecommenderPreview;
    error?: string;
};

/** Typing pause before an email is checked (also batches pasted lists). */
const CHECK_DELAY = 400;

/**
 * "Minta Rekomendasi Alumni": enter emails of verified alumni, each checked
 * on the server and shown as a chip (avatar + name, preview on hover/tap).
 * `submit` starts an application; `add` adds or replaces recommenders.
 */
export function RecommenderEmailModal({
    open,
    onOpenChange,
    mode,
    minimum,
    maximum,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode: 'submit' | 'add';
    /** Fewest valid emails to send. */
    minimum: number;
    /** Most emails allowed (5, or the free slots when adding). */
    maximum: number;
}) {
    const { t } = useLaravelReactI18n();
    const [entries, setEntries] = useState<Entry[]>([]);
    const [notice, setNotice] = useState<string | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const timers = useRef(new Map<string, number>());

    useEffect(() => {
        const pending = timers.current;

        return () => pending.forEach((id) => window.clearTimeout(id));
    }, []);

    const reasonText = (result: CheckResult, status: number) => {
        if (status === 429) {
            return result.message ?? t('alumni.errors.throttled');
        }

        switch (result.reason) {
            case 'self':
                return t('alumni.errors.self');
            case 'not_eligible':
                return t('alumni.errors.not_eligible');
            default:
                return t('alumni.errors.not_alumni');
        }
    };

    const update = (email: string, patch: Partial<Entry>) =>
        setEntries((list) =>
            list.map((entry) =>
                entry.email === email ? { ...entry, ...patch } : entry,
            ),
        );

    const check = async (email: string) => {
        timers.current.delete(email);

        try {
            const { status, data } = await postJson<CheckResult>(
                verification.checkEmail.url(),
                { email },
            );

            update(
                email,
                data.valid && data.preview
                    ? { state: 'valid', preview: data.preview }
                    : { state: 'invalid', error: reasonText(data, status) },
            );
        } catch {
            update(email, {
                state: 'invalid',
                error: t('alumni.errors.check_failed'),
            });
        }
    };

    const add = (raw: string) => {
        const email = raw.trim().toLowerCase();
        setNotice(null);

        if (entries.some((entry) => entry.email === email)) {
            setNotice(t('alumni.errors.duplicate'));

            return;
        }

        setEntries((list) => [...list, { email, state: 'checking' }]);
        timers.current.set(
            email,
            window.setTimeout(() => void check(email), CHECK_DELAY),
        );
    };

    const remove = (email: string) => {
        window.clearTimeout(timers.current.get(email));
        timers.current.delete(email);
        setEntries((list) => list.filter((entry) => entry.email !== email));
        setNotice(null);
    };

    const reset = () => {
        timers.current.forEach((id) => window.clearTimeout(id));
        timers.current.clear();
        setEntries([]);
        setNotice(null);
        setServerError(null);
    };

    const valid = entries.filter((entry) => entry.state === 'valid');
    const checking = entries.some((entry) => entry.state === 'checking');
    const ready =
        !checking && valid.length >= minimum && valid.length <= maximum;

    const send = () => {
        setSending(true);
        setServerError(null);
        router.post(
            mode === 'submit'
                ? verification.store.url()
                : verification.recommenders.store.url(),
            { recommender_emails: valid.map((entry) => entry.email) },
            {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onOpenChange(false);
                },
                onError: (errors) =>
                    setServerError(
                        errors.recommender_emails ??
                            Object.values(errors)[0] ??
                            null,
                    ),
                onFinish: () => setSending(false),
            },
        );
    };

    const chips: EmailChip[] = entries.map((entry) => ({
        key: entry.email,
        label: entry.email,
        state: entry.state,
    }));
    const previews = new Map(
        entries.map((entry) => [entry.email, entry.preview]),
    );
    const errors = entries.filter((entry) => entry.state === 'invalid');

    return (
        <Modal
            open={open}
            onOpenChange={(next) => {
                if (!next) {
                    reset();
                }

                onOpenChange(next);
            }}
            title={
                mode === 'submit'
                    ? t('alumni.modal.title')
                    : t('alumni.modal.add_title')
            }
            description={
                mode === 'submit'
                    ? t('alumni.modal.description', {
                          min: String(minimum),
                          max: String(maximum),
                      })
                    : t('alumni.modal.add_description', {
                          max: String(maximum),
                      })
            }
            footer={
                <>
                    <ModalClose asChild>
                        <Button variant="outline">{t('common.cancel')}</Button>
                    </ModalClose>
                    <Button onClick={send} disabled={!ready} loading={sending}>
                        {t('alumni.modal.send')}
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-4">
                <Alert variant="info">{t('alumni.modal.hint')}</Alert>
                <Field
                    id="recommender-emails"
                    label={t('alumni.fields.recommender_emails')}
                    hint={t('alumni.modal.input_hint')}
                    error={serverError ?? undefined}
                >
                    <EmailChipInput
                        chips={chips}
                        onAdd={add}
                        onRemove={remove}
                        max={maximum}
                        placeholder={t('alumni.modal.placeholder')}
                        renderChip={(chip) => {
                            const preview = previews.get(chip.key);

                            return preview ? (
                                <RecommenderEmailChip preview={preview} />
                            ) : (
                                <span className="truncate">{chip.key}</span>
                            );
                        }}
                    />
                </Field>
                {(notice || errors.length > 0) && (
                    <ul
                        className="flex flex-col gap-1 text-sm text-destructive"
                        aria-live="polite"
                    >
                        {notice && <li>{notice}</li>}
                        {errors.map((entry) => (
                            <li key={entry.email}>
                                <span className="font-semibold break-all">
                                    {entry.email}
                                </span>
                                : {entry.error}
                            </li>
                        ))}
                    </ul>
                )}
                <p className="text-sm text-body" aria-live="polite">
                    {t('alumni.modal.counter', {
                        count: String(valid.length),
                        min: String(minimum),
                        max: String(maximum),
                    })}
                </p>
            </div>
        </Modal>
    );
}
