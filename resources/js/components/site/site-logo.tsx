import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

type SiteLogoProps = {
    /** Light text for dark backgrounds (footer). */
    inverted?: boolean;
    className?: string;
};

/** PNL emblem + "IKATAN ALUMNI" (large) / "POLITEKNIK NEGERI LHOKSEUMAWE" (small). */
export function SiteLogo({ inverted = false, className }: SiteLogoProps) {
    const { t } = useLaravelReactI18n();

    return (
        <Link
            href={home()}
            className={cn(
                'inline-flex min-h-11 min-w-0 shrink-0 items-center gap-2.5 rounded-lg',
                className,
            )}
            aria-label={t('app.home_link')}
        >
            <LogoMark className="size-10 md:size-11" />
            <span
                className="flex min-w-0 flex-col leading-none uppercase"
                aria-hidden="true"
            >
                <span
                    className={cn(
                        'text-base font-extrabold tracking-tight md:text-lg',
                        inverted ? 'text-background' : 'text-ink',
                    )}
                >
                    {t('app.logo_title')}
                </span>
                <span
                    className={cn(
                        'mt-1 text-[10px] font-semibold tracking-wide whitespace-nowrap md:text-[11px]',
                        inverted ? 'text-surface' : 'text-body',
                    )}
                >
                    {t('app.logo_subtitle')}
                </span>
            </span>
        </Link>
    );
}

/** The PNL emblem alone (sized by `className`). */
export function LogoMark({ className }: { className?: string }) {
    return (
        <img
            src="/images/logo-ikapnl-256.webp"
            srcSet="/images/logo-ikapnl-256.webp 1x, /images/logo-ikapnl-512.webp 2x"
            alt=""
            width={256}
            height={248}
            className={cn('shrink-0 object-contain', className)}
        />
    );
}
