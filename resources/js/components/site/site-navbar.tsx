import { Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useEffect, useState } from 'react';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { MobileNav } from '@/components/site/mobile-nav';
import { SiteLogo } from '@/components/site/site-logo';
import { isActivePath, mainNav } from '@/components/site/site-nav';
import { UserMenu } from '@/components/site/user-menu';
import { cn } from '@/lib/utils';
import { login, register } from '@/routes';

/** White sticky navbar; full menu from `lg`, ☰ drawer below (DESIGN.md 3.5, 3.7). */
export function SiteNavbar() {
    const { t } = useLaravelReactI18n();
    const page = usePage();
    const user = page.props.auth.user;
    const [scrolled, setScrolled] = useState(
        () => typeof window !== 'undefined' && window.scrollY > 4,
    );

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4);
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <header
            className={cn(
                'sticky top-0 z-40 border-b border-border bg-background transition-shadow duration-200',
                scrolled && 'shadow-sm',
            )}
        >
            <Container className="flex h-16 items-center gap-4">
                <SiteLogo />

                <nav
                    aria-label={t('site.main_menu')}
                    className="ml-2 hidden flex-1 lg:block xl:ml-4"
                >
                    <ul className="flex items-center gap-1">
                        {mainNav.map((item) => {
                            const active = isActivePath(page.url, item.href);

                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                        className={cn(
                                            'relative inline-flex min-h-11 items-center px-2 font-medium text-ink transition-colors duration-150 after:absolute after:inset-x-2 after:bottom-1 after:h-0.5 after:transition-colors after:duration-150 xl:px-3 xl:after:inset-x-3',
                                            active
                                                ? 'after:bg-primary'
                                                : 'after:bg-transparent hover:after:bg-primary-dark',
                                        )}
                                    >
                                        {t(item.title)}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    <div className="hidden items-center gap-2 lg:flex">
                        {user ? (
                            <UserMenu user={user} />
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href={login()}>{t('nav.login')}</Link>
                                </Button>
                                <Button asChild>
                                    <Link href={register()}>
                                        {t('nav.register')}
                                    </Link>
                                </Button>
                            </>
                        )}
                    </div>
                    <MobileNav />
                </div>
            </Container>
        </header>
    );
}
