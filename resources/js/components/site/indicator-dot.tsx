import { cn } from '@/lib/utils';

type IndicatorDotProps = {
    /** Screen-reader text. */
    label: string;
    className?: string;
};

/** 10px red dot with a 2px white ring — pending recommendation requests (DESIGN.md 3.5). */
export function IndicatorDot({ label, className }: IndicatorDotProps) {
    return (
        <span
            className={cn(
                'pointer-events-none block size-2.5 rounded-full bg-destructive ring-2 ring-background',
                className,
            )}
        >
            <span className="sr-only">{label}</span>
        </span>
    );
}
