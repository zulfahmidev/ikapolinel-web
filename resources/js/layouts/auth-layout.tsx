import { Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import type { ReactNode } from 'react';
import { SiteLogo } from '@/components/site/site-logo';
import { Toast } from '@/components/site/toast';

type AuthLayoutProps = {
    /** Translation keys (set by each page through `Page.layout`). */
    title?: string;
    description?: string;
    children: ReactNode;
};

/**
 * Centered card on surface for login, registration, and password pages. No
 * navbar: the logo (linking home) sits at the top of the card.
 */
export default function AuthLayout({
    title = '',
    description = '',
    children,
}: AuthLayoutProps) {
    const { t } = useLaravelReactI18n();

    return (
        <div className="flex min-h-svh flex-col bg-surface">
            {title && <Head title={t(title)} />}
            <main className="flex flex-1 items-start justify-center px-4 py-8 md:items-center md:py-12">
                <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 md:p-8">
                    <div className="mb-6 border-b border-border pb-6">
                        <SiteLogo />
                    </div>
                    <div className="mb-6 grid gap-3">
                        <span
                            className="block h-1 w-10 bg-primary"
                            aria-hidden="true"
                        />
                        {title && (
                            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                                {t(title)}
                            </h1>
                        )}
                        {description && (
                            <p className="text-body">{t(description)}</p>
                        )}
                    </div>
                    {children}
                </div>
            </main>
            <footer className="py-6 text-center text-sm text-body">
                {t('site.footer.copyright', {
                    year: String(new Date().getFullYear()),
                })}
            </footer>
            <Toast />
        </div>
    );
}
