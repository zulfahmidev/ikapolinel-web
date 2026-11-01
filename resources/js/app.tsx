import { createInertiaApp } from '@inertiajs/react';
import { LaravelReactI18nProvider } from 'laravel-react-i18n';
import AdminLayout from '@/layouts/admin-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings-layout';
import SiteLayout from '@/layouts/site-layout';

const appName = import.meta.env.VITE_APP_NAME || 'IKAPNL';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name.startsWith('admin/'):
                return AdminLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('account/settings/'):
                return [SiteLayout, SettingsLayout];
            default:
                return SiteLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <LaravelReactI18nProvider
                locale="id"
                fallbackLocale="id"
                files={import.meta.glob('/lang/*.json', { eager: true })}
            >
                {app}
            </LaravelReactI18nProvider>
        );
    },
    progress: {
        color: 'var(--primary)',
    },
});
