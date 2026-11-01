import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
    icon: LucideIcon;
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
};

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-10 text-center',
                className,
            )}
        >
            <span className="grid size-12 place-items-center rounded-full bg-surface text-body">
                <Icon
                    className="size-6"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            </span>
            <p className="font-semibold text-ink">{title}</p>
            {description && (
                <p className="max-w-md text-sm text-body">{description}</p>
            )}
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}
