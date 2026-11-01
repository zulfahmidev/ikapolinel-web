import { router, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Flash } from '@/types';

type ToastItem = { id: number; type: 'success' | 'error'; message: string };

let nextId = 0;

function fromFlash(flash: Flash | undefined): ToastItem[] {
    const items: ToastItem[] = [];

    if (flash?.success) {
        items.push({ id: nextId++, type: 'success', message: flash.success });
    }

    if (flash?.error) {
        items.push({ id: nextId++, type: 'error', message: flash.error });
    }

    return items;
}

function ToastMessage({
    item,
    onDismiss,
}: {
    item: ToastItem;
    onDismiss: () => void;
}) {
    const { t } = useLaravelReactI18n();

    useEffect(() => {
        const timer = window.setTimeout(onDismiss, 5000);

        return () => window.clearTimeout(timer);
    }, [onDismiss]);

    const Icon = item.type === 'success' ? CircleCheck : CircleAlert;

    return (
        <div
            role={item.type === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex animate-in items-start gap-3 rounded-xl border border-border bg-background p-3 pl-4 shadow-lg fade-in-0 slide-in-from-bottom-2 md:slide-in-from-top-2"
        >
            <Icon
                className={
                    item.type === 'success'
                        ? 'mt-2.5 size-5 shrink-0 text-success'
                        : 'mt-2.5 size-5 shrink-0 text-destructive'
                }
                strokeWidth={1.75}
                aria-hidden="true"
            />
            <p className="flex-1 py-2 text-sm text-ink">{item.message}</p>
            <button
                type="button"
                onClick={onDismiss}
                aria-label={t('components.close')}
                className="grid size-11 shrink-0 place-items-center rounded-lg text-body transition-colors hover:bg-surface hover:text-ink"
            >
                <X className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
        </div>
    );
}

/** Shows Laravel session flash messages (`flash.success` / `flash.error`). */
export function Toast() {
    const { flash } = usePage().props;
    const [items, setItems] = useState<ToastItem[]>(() => fromFlash(flash));

    useEffect(
        () =>
            router.on('success', (event) => {
                const next = fromFlash(
                    event.detail.page.props.flash as Flash | undefined,
                );

                if (next.length > 0) {
                    setItems((current) => [...current, ...next]);
                }
            }),
        [],
    );

    const dismiss = (id: number) =>
        setItems((current) => current.filter((item) => item.id !== id));

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col gap-2 md:top-20 md:right-6 md:bottom-auto md:left-auto md:w-96"
        >
            {items.map((item) => (
                <ToastMessage
                    key={item.id}
                    item={item}
                    onDismiss={() => dismiss(item.id)}
                />
            ))}
        </div>
    );
}
