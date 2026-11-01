import { cn } from '@/lib/utils';

type ProgressBarProps = {
    /** 0–100. */
    value: number;
    /** Accessible name. */
    label?: string;
    className?: string;
};

export function ProgressBar({ value, label, className }: ProgressBarProps) {
    const clamped = Math.min(100, Math.max(0, Math.round(value)));

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={clamped}
            className={cn(
                'h-2 w-full overflow-hidden rounded-full bg-surface',
                className,
            )}
        >
            <div
                className="h-full rounded-full bg-primary transition-[width] duration-200"
                style={{ width: `${clamped}%` }}
            />
        </div>
    );
}
