import { useLaravelReactI18n } from 'laravel-react-i18n';
import type { ReactNode } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

type ConfirmDialogProps = {
    title: string;
    description?: ReactNode;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
    /** Element that opens the dialog (uncontrolled use). */
    trigger?: ReactNode;
    /** Controlled use, e.g. opened from a row action menu. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    processing?: boolean;
    /** Extra content between description and buttons (e.g. a note field). */
    children?: ReactNode;
};

export function ConfirmDialog({
    title,
    description,
    confirmLabel,
    destructive = false,
    onConfirm,
    trigger,
    open,
    onOpenChange,
    processing = false,
    children,
}: ConfirmDialogProps) {
    const { t } = useLaravelReactI18n();

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            {trigger && (
                <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
            )}
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    {description && (
                        <AlertDialogDescription>
                            {description}
                        </AlertDialogDescription>
                    )}
                </AlertDialogHeader>
                {children}
                <AlertDialogFooter>
                    <AlertDialogCancel className="h-11 sm:h-9">
                        {t('admin.common.cancel')}
                    </AlertDialogCancel>
                    <AlertDialogAction
                        disabled={processing}
                        variant={destructive ? 'destructive' : 'default'}
                        className="h-11 sm:h-9"
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
