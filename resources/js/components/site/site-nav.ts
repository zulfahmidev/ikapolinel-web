import { dashboard as adminDashboard } from '@/routes/admin';
import { show as profileShow } from '@/routes/profile';
import { edit as accountEdit } from '@/routes/settings/account';

export type SiteNavItem = {
    /** Translation key. */
    title: string;
    href: string;
};

/**
 * Main menu. Pages arrive in later tasks (news/communities: Task 4,
 * events/jobs: Task 5, alumni gate & directory: Task 8).
 */
export const mainNav: SiteNavItem[] = [
    { title: 'nav.news', href: '/news' },
    { title: 'nav.events', href: '/events' },
    { title: 'nav.communities', href: '/communities' },
    { title: 'nav.jobs', href: '/jobs' },
    { title: 'nav.alumni', href: '/alumni' },
];

export type AccountNavItem = SiteNavItem & {
    key: 'profile' | 'recommendations' | 'settings' | 'admin';
    /** Hidden until the page exists (flag flipped by the task that builds it). */
    enabled: boolean;
    adminOnly?: boolean;
};

export const accountNav: AccountNavItem[] = [
    {
        key: 'profile',
        title: 'nav.my_profile',
        href: profileShow.url(),
        enabled: true,
    },
    // Task 7 creates `recommendations.index` and switches this on.
    {
        key: 'recommendations',
        title: 'nav.recommendations',
        href: '/recommendations',
        enabled: false,
    },
    {
        key: 'settings',
        title: 'nav.settings',
        href: accountEdit.url(),
        enabled: true,
    },
    {
        key: 'admin',
        title: 'nav.admin_panel',
        href: adminDashboard.url(),
        enabled: true,
        adminOnly: true,
    },
];

export function isActivePath(currentUrl: string, href: string): boolean {
    const path = currentUrl.split('?')[0];

    return path === href || path.startsWith(`${href}/`);
}
