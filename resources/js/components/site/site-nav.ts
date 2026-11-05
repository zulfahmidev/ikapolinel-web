import { dashboard as adminDashboard } from '@/routes/admin';
import { show as profileShow } from '@/routes/profile';
import { index as recommendationsIndex } from '@/routes/recommendations';
import { edit as accountEdit } from '@/routes/settings/account';

export type SiteNavItem = {
    /** Translation key. */
    title: string;
    href: string;
};

/**
 * Main menu. "Alumni" shows for everyone: verified alumni get the
 * directory, others an invitation page.
 */
export const mainNav: SiteNavItem[] = [
    { title: 'nav.news', href: '/news' },
    { title: 'nav.events', href: '/events' },
    { title: 'nav.communities', href: '/communities' },
    { title: 'nav.jobs', href: '/jobs' },
    { title: 'nav.alumni', href: '/alumni' },
    { title: 'nav.about', href: '/about' },
];

export type AccountNavItem = SiteNavItem & {
    key: 'profile' | 'recommendations' | 'settings' | 'admin';
    /** Hidden until the page exists (flag flipped by the task that builds it). */
    enabled: boolean;
    adminOnly?: boolean;
    alumniOnly?: boolean;
};

export const accountNav: AccountNavItem[] = [
    {
        key: 'profile',
        title: 'nav.my_profile',
        href: profileShow.url(),
        enabled: true,
    },
    // Verified alumni (and anyone with a waiting request) only.
    {
        key: 'recommendations',
        title: 'nav.recommendations',
        href: recommendationsIndex.url(),
        enabled: true,
        alumniOnly: true,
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
