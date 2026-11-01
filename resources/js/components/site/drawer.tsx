import * as Dialog from '@radix-ui/react-dialog';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const sides = {
    right: 'inset-y-0 right-0 h-full w-full sm:max-w-sm data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
    left: 'inset-y-0 left-0 h-full w-full sm:max-w-sm data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
    bottom: 'inset-x-0 bottom-0 max-h-[90vh] rounded-t-xl data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
} as const;

export type DrawerProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    side?: keyof typeof sides;
    /** Accessible title; shown in the header unless `header` replaces it. */
    title: string;
    /** Custom header content (the title then stays screen-reader only). */
    header?: ReactNode;
    footer?: ReactNode;
    trigger?: ReactNode;
    className?: string;
    children?: ReactNode;
};

/** Sliding panel (mobile navigation, filters) on the unstyled Radix dialog. */
export function Drawer({
    open,
    onOpenChange,
    side = 'right',
    title,
    header,
    footer,
    trigger,
    className,
    children,
}: DrawerProps) {
    const { t } = useLaravelReactI18n();

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <Dialog.Content
                    aria-describedby={undefined}
                    className={cn(
                        'fixed z-50 flex flex-col bg-background shadow-xl duration-200 focus:outline-none data-[state=closed]:animate-out data-[state=open]:animate-in',
                        sides[side],
                        className,
                    )}
                >
                    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                        <div className="min-w-0 flex-1">
                            {header ? (
                                <>
                                    <Dialog.Title className="sr-only">
                                        {title}
                                    </Dialog.Title>
                                    {header}
                                </>
                            ) : (
                                <Dialog.Title className="text-lg font-bold text-ink">
                                    {title}
                                </Dialog.Title>
                            )}
                        </div>
                        <Dialog.Close
                            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-ink transition-colors hover:bg-surface"
                            aria-label={t('components.close')}
                        >
                            <X
                                className="size-5"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                        </Dialog.Close>
                    </div>
                    <div className="flex-1 overflow-y-auto px-4 py-4">
                        {children}
                    </div>
                    {footer && (
                        <div className="flex gap-2 border-t border-border px-4 py-3 *:flex-1">
                            {footer}
                        </div>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
