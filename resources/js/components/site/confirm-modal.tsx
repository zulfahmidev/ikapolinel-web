import { useLaravelReactI18n } from 'laravel-react-i18n';
import type { ReactNode } from 'react';
import { Button } from '@/components/site/button';
import { Modal, ModalClose } from '@/components/site/modal';

type ConfirmModalProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: ReactNode;
    title: ReactNode;
    message: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    variant?: 'primary' | 'dark' | 'danger';
    processing?: boolean;
    onConfirm: () => void;
    /** Extra content under the message (e.g. a note field). */
    children?: ReactNode;
};

export function ConfirmModal({
    open,
    onOpenChange,
    trigger,
    title,
    message,
    confirmLabel,
    cancelLabel,
    variant = 'primary',
    processing = false,
    onConfirm,
    children,
}: ConfirmModalProps) {
    const { t } = useLaravelReactI18n();

    return (
        <Modal
            open={open}
            onOpenChange={onOpenChange}
            trigger={trigger}
            title={title}
            size="sm"
            footer={
                <>
                    <ModalClose asChild>
                        <Button variant="outline" disabled={processing}>
                            {cancelLabel ?? t('common.cancel')}
                        </Button>
                    </ModalClose>
                    <Button
                        variant={variant}
                        loading={processing}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <div className="grid gap-4">
                <div className="text-body">{message}</div>
                {children}
            </div>
        </Modal>
    );
}
