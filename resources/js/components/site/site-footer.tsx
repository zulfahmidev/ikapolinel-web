import { Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Container } from '@/components/site/container';
import { SiteLogo } from '@/components/site/site-logo';
import { mainNav } from '@/components/site/site-nav';
import { visibleAccountNav } from '@/components/site/user-menu';
import { about, login, register } from '@/routes';

const linkClasses =
    'inline-flex min-h-11 items-center text-surface transition-colors duration-150 hover:text-primary lg:min-h-9';

/** Ink footer with yellow column headings. */
export function SiteFooter() {
    const { t } = useLaravelReactI18n();
    const user = usePage().props.auth.user;
    const accountLinks = user
        ? visibleAccountNav(user).map((item) => ({
              title: item.title,
              href: item.href,
          }))
        : [
              { title: 'nav.login', href: login.url() },
              { title: 'nav.register', href: register.url() },
          ];

    return (
        <footer className="bg-ink text-surface">
            <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4 lg:py-16">
                <div className="grid content-start gap-4 lg:col-span-2">
                    <SiteLogo inverted />
                    <p className="max-w-sm text-sm text-surface">
                        {t('site.footer.tagline')}
                    </p>
                </div>
                <div>
                    <h2 className="mb-3 font-bold text-primary">
                        {t('site.footer.explore')}
                    </h2>
                    <ul>
                        {mainNav.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className={linkClasses}>
                                    {t(item.title)}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <Link href={about.url()} className={linkClasses}>
                                {t('nav.about')}
                            </Link>
                        </li>
                    </ul>
                </div>
                <div>
                    <h2 className="mb-3 font-bold text-primary">
                        {t('site.footer.account')}
                    </h2>
                    <ul>
                        {accountLinks.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className={linkClasses}>
                                    {t(item.title)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </Container>
            <div className="border-t border-body">
                <Container className="py-6 text-sm text-surface">
                    {t('site.footer.copyright', {
                        year: String(new Date().getFullYear()),
                    })}
                </Container>
            </div>
        </footer>
    );
}
