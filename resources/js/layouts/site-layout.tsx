import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteNavbar } from '@/components/site/site-navbar';
import { Toast } from '@/components/site/toast';

type SiteLayoutProps = {
    /** Document title (pages usually set <Head> themselves). */
    title?: string;
    children: ReactNode;
};

/** Public site and user pages: navbar + content + footer + flash toasts. */
export default function SiteLayout({ title, children }: SiteLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col bg-background">
            {title && <Head title={title} />}
            <a
                href="#main-content"
                className="sr-only z-50 rounded-lg bg-ink px-4 py-3 font-semibold text-background focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
            >
                Lewati ke konten utama
            </a>
            <SiteNavbar />
            <main id="main-content" className="flex-1">
                {children}
            </main>
            <SiteFooter />
            <Toast />
        </div>
    );
}
