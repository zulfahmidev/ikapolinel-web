import { Head, Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { login, register } from '@/routes';
import { show as profileShow } from '@/routes/profile';

// Temporary landing page; the real home page (hero, news, events, jobs) is built in Task 8.
export default function Welcome() {
    const { auth } = usePage().props;
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('nav.home')} />
            <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center">
                <span className="h-1 w-10 bg-primary" aria-hidden="true" />
                <h1 className="text-3xl font-extrabold tracking-tight text-ink">
                    {t('app.name')}
                </h1>
                <p className="text-body">{t('app.tagline')}</p>
                <nav className="flex flex-wrap items-center justify-center gap-3">
                    {auth.user ? (
                        <Link
                            href={profileShow()}
                            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-ink hover:bg-primary-dark"
                        >
                            {t('nav.my_profile')}
                        </Link>
                    ) : (
                        <>
                            <Link
                                href={login()}
                                className="inline-flex min-h-11 items-center rounded-lg border border-ink px-5 font-semibold text-ink hover:bg-surface"
                            >
                                {t('nav.login')}
                            </Link>
                            <Link
                                href={register()}
                                className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-semibold text-ink hover:bg-primary-dark"
                            >
                                {t('nav.register')}
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </>
    );
}
