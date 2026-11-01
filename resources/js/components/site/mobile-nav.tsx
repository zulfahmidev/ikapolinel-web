import { Link, router, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { Drawer } from '@/components/site/drawer';
import { IconButton } from '@/components/site/icon-button';
import { IndicatorDot } from '@/components/site/indicator-dot';
import { SiteLogo } from '@/components/site/site-logo';
import { isActivePath, mainNav } from '@/components/site/site-nav';
import {
    accountNavIcons,
    visibleAccountNav,
} from '@/components/site/user-menu';
import { cn } from '@/lib/utils';
import { login, logout, register } from '@/routes';

const linkClasses =
    'flex min-h-12 items-center gap-3 rounded-lg px-3 text-base font-semibold text-ink transition-colors hover:bg-surface';

/** ☰ button + full-height drawer with the main menu and account links (below `lg`). */
export function MobileNav() {
    const { t } = useLaravelReactI18n();
    const page = usePage();
    const user = page.props.auth.user;
    const pending = user?.has_pending_recommendations ?? false;
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    return (
        <Drawer
            open={open}
            onOpenChange={setOpen}
            side="right"
            title={t('site.menu')}
            trigger={
                <IconButton
                    icon={Menu}
                    label={t('site.open_menu')}
                    className="lg:hidden"
                >
                    {pending && (
                        <IndicatorDot
                            label={t('site.pending_recommendations')}
                            className="absolute top-2 right-2"
                        />
                    )}
                </IconButton>
            }
            header={
                user ? (
                    <div className="flex min-w-0 items-center gap-3">
                        <Avatar
                            src={user.avatar_url}
                            name={user.name}
                            size="sm"
                        />
                        <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink">
                                {user.name}
                            </span>
                            <span className="block truncate text-sm text-body">
                                {user.email}
                            </span>
                        </span>
                    </div>
                ) : (
                    <SiteLogo />
                )
            }
        >
            <nav aria-label={t('site.main_menu')}>
                <ul className="grid gap-1">
                    {mainNav.map((item) => {
                        const active = isActivePath(page.url, item.href);

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    onClick={close}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        linkClasses,
                                        active &&
                                            'bg-surface shadow-[inset_3px_0_0_var(--color-primary)]',
                                    )}
                                >
                                    {t(item.title)}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="my-4 h-px bg-border" />

            {user ? (
                <ul className="grid gap-1">
                    {visibleAccountNav(user).map((item) => {
                        const Icon = accountNavIcons[item.key];

                        return (
                            <li key={item.key}>
                                <Link
                                    href={item.href}
                                    onClick={close}
                                    className={cn(linkClasses, 'font-medium')}
                                >
                                    <Icon
                                        className="size-5 text-body"
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                    <span className="flex-1">
                                        {t(item.title)}
                                    </span>
                                    {item.key === 'recommendations' &&
                                        pending && (
                                            <IndicatorDot
                                                label={t(
                                                    'site.pending_recommendations',
                                                )}
                                            />
                                        )}
                                </Link>
                            </li>
                        );
                    })}
                    <li>
                        <Link
                            href={logout()}
                            as="button"
                            onClick={() => {
                                close();
                                router.flushAll();
                            }}
                            className={cn(linkClasses, 'w-full font-medium')}
                        >
                            <LogOut
                                className="size-5 text-body"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            {t('nav.logout')}
                        </Link>
                    </li>
                </ul>
            ) : (
                <div className="grid gap-2">
                    <Button variant="outline" asChild>
                        <Link href={login()} onClick={close}>
                            {t('nav.login')}
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href={register()} onClick={close}>
                            {t('nav.register')}
                        </Link>
                    </Button>
                </div>
            )}
        </Drawer>
    );
}
