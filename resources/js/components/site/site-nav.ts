import { dashboard as adminDashboard } from '@/routes/admin';
import { show as profileShow } from '@/routes/profile';
import { index as recommendationsIndex } from '@/routes/recommendations';
import { edit as accountEdit } from '@/routes/settings/account';

export type SiteNavItem = {
    /** Display label. */
    title: string;
    href: string;
};

/**
 * Main menu. "Alumni" shows for everyone: verified alumni get the
 * directory, others an invitation page.
 */
export const mainNav: SiteNavItem[] = [
    { title: 'Berita', href: '/news' },
    { title: 'Acara', href: '/events' },
    { title: 'Komunitas', href: '/communities' },
    { title: 'Lowongan', href: '/jobs' },
    { title: 'Alumni', href: '/alumni' },
    { title: 'Tentang', href: '/about' },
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
        title: 'Profil Saya',
        href: profileShow.url(),
        enabled: true,
    },
    // Verified alumni (and anyone with a waiting request) only.
    {
        key: 'recommendations',
        title: 'Permintaan Rekomendasi',
        href: recommendationsIndex.url(),
        enabled: true,
        alumniOnly: true,
    },
    {
        key: 'settings',
        title: 'Pengaturan',
        href: accountEdit.url(),
        enabled: true,
    },
    {
        key: 'admin',
        title: 'Admin Panel',
        href: adminDashboard.url(),
        enabled: true,
        adminOnly: true,
    },
];

export function isActivePath(currentUrl: string, href: string): boolean {
    const path = currentUrl.split('?')[0];

    return path === href || path.startsWith(`${href}/`);
}
