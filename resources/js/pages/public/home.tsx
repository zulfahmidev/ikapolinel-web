import { Head, Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { register } from '@/routes';
import { show as profileShow } from '@/routes/profile';

// Placeholder hero; the full home page (news, events, jobs, CTA) is built in Task 8.
export default function Home() {
    const { t } = useLaravelReactI18n();
    const user = usePage().props.auth.user;

    return (
        <>
            <Head title={t('nav.home')} />
            <section className="bg-ink">
                <Container className="grid gap-6 py-16 md:py-24">
                    <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-background md:text-5xl">
                        {t('home.hero.title_before')}{' '}
                        <span className="text-primary">
                            {t('home.hero.title_highlight')}
                        </span>
                    </h1>
                    <p className="max-w-2xl text-lg text-surface">
                        {t('app.tagline')}
                    </p>
                    <div>
                        <Button size="lg" asChild>
                            <Link href={user ? profileShow() : register()}>
                                {user
                                    ? t('nav.my_profile')
                                    : t('home.hero.cta')}
                            </Link>
                        </Button>
                    </div>
                </Container>
            </section>
        </>
    );
}
