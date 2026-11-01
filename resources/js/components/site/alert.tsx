import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const variants = {
    info: { box: 'border-border bg-surface', icon: 'text-ink', Icon: Info },
    success: {
        box: 'border-success/40 bg-background',
        icon: 'text-success',
        Icon: CircleCheck,
    },
    warning: {
        box: 'border-primary-dark bg-primary/10',
        icon: 'text-primary-dark',
        Icon: TriangleAlert,
    },
    error: {
        box: 'border-destructive/40 bg-background',
        icon: 'text-destructive',
        Icon: CircleAlert,
    },
} as const;

type AlertProps = {
    variant?: keyof typeof variants;
    title?: ReactNode;
    /** Extra element on the right/bottom (e.g. a button). */
    action?: ReactNode;
    className?: string;
    children?: ReactNode;
};

/** Inline message / banner. */
export function Alert({
    variant = 'info',
    title,
    action,
    className,
    children,
}: AlertProps) {
    const { box, icon, Icon } = variants[variant];

    return (
        <div
            role={variant === 'error' ? 'alert' : 'status'}
            className={cn(
                'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start',
                box,
                className,
            )}
        >
            <div className="flex flex-1 gap-3">
                <Icon
                    className={cn('mt-0.5 size-5 shrink-0', icon)}
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
                <div className="grid gap-1 text-sm text-ink">
                    {title && <p className="font-semibold">{title}</p>}
                    {children && <div className="text-body">{children}</div>}
                </div>
            </div>
            {action && <div className="shrink-0 sm:self-center">{action}</div>}
        </div>
    );
}
