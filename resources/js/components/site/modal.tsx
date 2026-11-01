import * as Dialog from '@radix-ui/react-dialog';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const sizes = {
    sm: 'md:max-w-md',
    md: 'md:max-w-lg',
    lg: 'md:max-w-2xl',
} as const;

export type ModalProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    /** Action buttons; pinned to the bottom of the screen on phones. */
    footer?: ReactNode;
    /** Optional element that opens the modal (rendered with `asChild`). */
    trigger?: ReactNode;
    size?: keyof typeof sizes;
    className?: string;
    children?: ReactNode;
};

/**
 * Dialog built on the unstyled Radix primitive (focus trap, Esc, ARIA).
 * Full screen below `md`, centred card from `md` up (DESIGN.md 3.7).
 */
export function Modal({
    open,
    onOpenChange,
    title,
    description,
    footer,
    trigger,
    size = 'md',
    className,
    children,
}: ModalProps) {
    const { t } = useLaravelReactI18n();

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <Dialog.Content
                    {...(description ? {} : { 'aria-describedby': undefined })}
                    className={cn(
                        'fixed inset-0 z-50 flex flex-col bg-background duration-200 focus:outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2',
                        'md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[85vh] md:w-[calc(100%-3rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:shadow-xl',
                        sizes[size],
                        className,
                    )}
                >
                    <div className="flex items-start gap-3 border-b border-border px-4 py-3 md:px-6 md:py-4">
                        <div className="min-w-0 flex-1 pt-2">
                            <Dialog.Title className="text-lg font-bold text-ink">
                                {title}
                            </Dialog.Title>
                            {description && (
                                <Dialog.Description className="mt-1 text-sm text-body">
                                    {description}
                                </Dialog.Description>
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
                    <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6">
                        {children}
                    </div>
                    {footer && (
                        <div className="flex flex-col-reverse gap-2 border-t border-border bg-background px-4 py-3 *:w-full sm:flex-row sm:justify-end sm:*:w-auto md:px-6 md:py-4">
                            {footer}
                        </div>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

/** Closes the surrounding Modal/Drawer (use with `asChild` around a Button). */
export const ModalClose = Dialog.Close;
