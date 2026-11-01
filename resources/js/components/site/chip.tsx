import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ChipProps = {
    removeLabel: string;
    onRemove: () => void;
    className?: string;
    children: ReactNode;
};

/** Removable pill used by TagInput and EmailChipInput (44px hit area on the ✕). */
export function Chip({
    removeLabel,
    onRemove,
    className,
    children,
}: ChipProps) {
    return (
        <span
            className={cn(
                'inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-transparent bg-surface py-1 pr-1 pl-3 text-sm text-ink',
                className,
            )}
        >
            <span className="flex min-w-0 items-center gap-1.5">
                {children}
            </span>
            <button
                type="button"
                onClick={onRemove}
                aria-label={removeLabel}
                className="relative grid size-7 shrink-0 place-items-center rounded-full text-body transition-colors before:absolute before:-inset-2 hover:bg-border hover:text-ink"
            >
                <X className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
        </span>
    );
}
