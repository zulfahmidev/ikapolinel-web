import { Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    ArrowRight,
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
} from 'lucide-react';
import type { SVGProps } from 'react';
import { Container } from '@/components/site/container';
import { SiteLogo } from '@/components/site/site-logo';
import { mainNav } from '@/components/site/site-nav';
import {
    index as communitiesIndex,
    show as communityShow,
} from '@/routes/communities';

const linkClasses =
    'inline-flex min-h-11 items-center text-surface transition-colors duration-150 hover:text-primary lg:min-h-9';

/** X (formerly Twitter) logo; Lucide only ships the old bird. */
function XIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

/** IKAPNL social media accounts (temporary URLs). */
const socialLinks = [
    {
        name: 'Instagram',
        href: 'https://www.instagram.com/ikapnl',
        icon: Instagram,
    },
    {
        name: 'Facebook',
        href: 'https://www.facebook.com/ikapnl',
        icon: Facebook,
    },
    { name: 'X', href: 'https://x.com/ikapnl', icon: XIcon },
    {
        name: 'LinkedIn',
        href: 'https://www.linkedin.com/company/ikapnl',
        icon: Linkedin,
    },
];

/** Ink footer with yellow column headings. */
export function SiteFooter() {
    const { t } = useLaravelReactI18n();
    const footer = usePage().props.footer;

    return (
        <footer className="bg-ink text-surface">
            <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-8 lg:py-16">
                <div className="grid content-start gap-4">
                    <SiteLogo inverted />
                    <p className="max-w-sm text-base text-surface">
                        {t('site.footer.tagline')}
                    </p>
                    <ul
                        className="flex flex-wrap gap-2"
                        aria-label={t('site.footer.social')}
                    >
                        {socialLinks.map((item) => (
                            <li key={item.name}>
                                <a
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={item.name}
                                    className="inline-flex size-11 items-center justify-center rounded-full border border-body text-surface transition-colors duration-150 hover:border-primary hover:text-primary"
                                >
                                    <item.icon
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="min-w-0">
                    <h2 className="mb-3 font-bold text-primary">
                        {t('site.footer.navigation')}
                    </h2>
                    <ul>
                        {mainNav.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className={linkClasses}>
                                    {t(item.title)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="min-w-0">
                    <h2 className="mb-3 font-bold text-primary">
                        {t('site.footer.communities')}
                    </h2>
                    <ul>
                        {footer?.communities.map((community) => (
                            <li key={community.slug}>
                                <Link
                                    href={communityShow(community.slug)}
                                    className={`${linkClasses} break-words`}
                                >
                                    {community.name}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <Link
                                href={communitiesIndex()}
                                className={`${linkClasses} gap-1.5 font-semibold`}
                            >
                                {t('site.footer.see_all')}
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </li>
                    </ul>
                </div>
                <div className="min-w-0">
                    <h2 className="mb-3 font-bold text-primary">
                        {t('site.footer.contact')}
                    </h2>
                    <ul className="grid gap-1">
                        {footer?.contact_email && (
                            <li>
                                <a
                                    href={`mailto:${footer.contact_email}`}
                                    className={`${linkClasses} max-w-full gap-2`}
                                >
                                    <Mail
                                        className="size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    {/* Long addresses wrap instead of widening the page. */}
                                    <span className="min-w-0 break-all">
                                        {footer.contact_email}
                                    </span>
                                </a>
                            </li>
                        )}
                        <li className="flex min-h-11 items-center gap-2 lg:min-h-9">
                            <MapPin
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            {t('site.footer.location')}
                        </li>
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
