import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { home } from '@/routes';
import { cn } from '@/lib/utils';

type SiteLogoProps = {
    /** Light text for dark backgrounds (footer). */
    inverted?: boolean;
    className?: string;
};

/** Text wordmark until an official logo file is provided. */
export function SiteLogo({ inverted = false, className }: SiteLogoProps) {
    const { t } = useLaravelReactI18n();

    return (
        <Link
            href={home()}
            className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg',
                className,
            )}
            aria-label={t('app.home_link')}
        >
            <span
                className="grid size-9 place-items-center rounded-lg bg-primary text-sm font-extrabold text-ink"
                aria-hidden="true"
            >
                {t('app.logo_mark')}
            </span>
            <span
                className={cn(
                    'text-xl font-extrabold tracking-tight',
                    inverted ? 'text-background' : 'text-ink',
                )}
            >
                {t('app.name')}
            </span>
        </Link>
    );
}
