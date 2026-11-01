import { Link, router, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    ChevronDown,
    LogOut,
    Settings,
    ShieldCheck,
    UserRound,
    UserRoundCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Avatar } from '@/components/site/avatar';
import {
    Dropdown,
    DropdownContent,
    DropdownItem,
    DropdownLabel,
    DropdownSeparator,
    DropdownTrigger,
} from '@/components/site/dropdown';
import { IndicatorDot } from '@/components/site/indicator-dot';
import { accountNav } from '@/components/site/site-nav';
import type { AccountNavItem } from '@/components/site/site-nav';
import { logout } from '@/routes';
import type { AuthUser } from '@/types';

export const accountNavIcons: Record<AccountNavItem['key'], LucideIcon> = {
    profile: UserRound,
    recommendations: UserRoundCheck,
    settings: Settings,
    admin: ShieldCheck,
};

export function visibleAccountNav(user: AuthUser): AccountNavItem[] {
    return accountNav.filter(
        (item) =>
            item.enabled &&
            (!item.adminOnly || user.is_admin) &&
            (!item.alumniOnly ||
                user.is_verified_alumni ||
                user.has_pending_recommendations),
    );
}

/** Desktop avatar dropdown (Profil Saya, Permintaan Rekomendasi, Pengaturan, Admin Panel, Keluar). */
export function UserMenu({ user }: { user: AuthUser }) {
    const { t } = useLaravelReactI18n();
    const pending =
        usePage().props.auth.user?.has_pending_recommendations ?? false;

    return (
        <Dropdown modal={false}>
            <DropdownTrigger
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full p-1 pr-2 transition-colors hover:bg-surface"
                aria-label={t('site.account_menu')}
            >
                <span className="relative">
                    <Avatar src={user.avatar_url} name={user.name} size="sm" />
                    {pending && (
                        <IndicatorDot
                            label={t('site.pending_recommendations')}
                            className="absolute top-0 right-0"
                        />
                    )}
                </span>
                <ChevronDown
                    className="size-4 text-body"
                    strokeWidth={1.75}
                    aria-hidden="true"
                />
            </DropdownTrigger>
            <DropdownContent className="w-72">
                <DropdownLabel className="flex items-center gap-3 py-2">
                    <Avatar src={user.avatar_url} name={user.name} size="md" />
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-ink">
                            {user.name}
                        </span>
                        <span className="block truncate text-sm text-body">
                            {user.email}
                        </span>
                    </span>
                </DropdownLabel>
                <DropdownSeparator />
                {visibleAccountNav(user).map((item) => {
                    const Icon = accountNavIcons[item.key];

                    return (
                        <DropdownItem key={item.key} asChild>
                            <Link href={item.href}>
                                <Icon strokeWidth={1.75} aria-hidden="true" />
                                <span className="flex-1">{t(item.title)}</span>
                                {item.key === 'recommendations' && pending && (
                                    <IndicatorDot
                                        label={t(
                                            'site.pending_recommendations',
                                        )}
                                    />
                                )}
                            </Link>
                        </DropdownItem>
                    );
                })}
                <DropdownSeparator />
                <DropdownItem asChild>
                    <Link
                        href={logout()}
                        as="button"
                        onClick={() => router.flushAll()}
                    >
                        <LogOut strokeWidth={1.75} aria-hidden="true" />
                        {t('nav.logout')}
                    </Link>
                </DropdownItem>
            </DropdownContent>
        </Dropdown>
    );
}
