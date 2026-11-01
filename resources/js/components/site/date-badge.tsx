import { cn } from '@/lib/utils';

type DateBadgeProps = {
    /** ISO date string or Date. */
    date: string | Date;
    className?: string;
};

const dayFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    timeZone: 'Asia/Jakarta',
});
const monthFormatter = new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    timeZone: 'Asia/Jakarta',
});
const fullFormatter = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeZone: 'Asia/Jakarta',
});

/** Event date box: ink background, yellow day, white month. */
export function DateBadge({ date, className }: DateBadgeProps) {
    const value = typeof date === 'string' ? new Date(date) : date;

    return (
        <span
            className={cn(
                'inline-flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-ink py-1.5 leading-none',
                className,
            )}
        >
            <span className="sr-only">{fullFormatter.format(value)}</span>
            <span
                className="text-2xl font-extrabold text-primary"
                aria-hidden="true"
            >
                {dayFormatter.format(value)}
            </span>
            <span
                className="mt-1 text-xs font-semibold text-background uppercase"
                aria-hidden="true"
            >
                {monthFormatter.format(value).replace('.', '')}
            </span>
        </span>
    );
}
