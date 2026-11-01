import { useLaravelReactI18n } from 'laravel-react-i18n';
import { BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

type VerifiedBadgeProps = {
    /** Icon only (the label stays available to screen readers). */
    compact?: boolean;
    className?: string;
};

/** "Alumni Terverifikasi" badge — the only place yellow marks a person. */
export function VerifiedBadge({
    compact = false,
    className,
}: VerifiedBadgeProps) {
    const { t } = useLaravelReactI18n();
    const label = t('components.verified_badge');

    if (compact) {
        return (
            <span
                className={cn(
                    'inline-grid size-6 shrink-0 place-items-center rounded-full bg-primary text-ink',
                    className,
                )}
                title={label}
            >
                <BadgeCheck
                    className="size-4"
                    strokeWidth={2}
                    aria-hidden="true"
                />
                <span className="sr-only">{label}</span>
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-ink',
                className,
            )}
        >
            <BadgeCheck className="size-4" strokeWidth={2} aria-hidden="true" />
            {label}
        </span>
    );
}
