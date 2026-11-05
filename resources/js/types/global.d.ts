import type { Auth, Flash } from '@/types/auth';

/** Shared `footer` prop: latest communities and the admin contact email. */
type SiteFooterData = {
    communities: { name: string; slug: string }[];
    contact_email: string | null;
};

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            flash: Flash;
            footer: SiteFooterData | null;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
