import { KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '@/components/site/container';
import { SectionHeading } from '@/components/site/section-heading';
import { SideNav } from '@/components/site/side-nav';
import type { SideNavItem } from '@/components/site/side-nav';
import { edit as accountEdit } from '@/routes/settings/account';
import { edit as passwordEdit } from '@/routes/settings/password';
import { edit as privacyEdit } from '@/routes/settings/privacy';

/** Settings pages: SideNav on the left (tabs on phones), form card on the right. */
export default function SettingsLayout({ children }: { children: ReactNode }) {
    const items: SideNavItem[] = [
        {
            title: 'Akun',
            href: accountEdit.url(),
            icon: UserRound,
        },
        {
            title: 'Password',
            href: passwordEdit.url(),
            icon: KeyRound,
        },
        {
            title: 'Privasi',
            href: privacyEdit.url(),
            icon: ShieldCheck,
        },
    ];

    return (
        <Container className="py-8 md:py-12">
            <SectionHeading
                as="h1"
                title="Pengaturan"
                className="mb-6 md:mb-8"
            />
            <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
                <SideNav items={items} label="Pengaturan" />
                <div className="max-w-2xl min-w-0">{children}</div>
            </div>
        </Container>
    );
}
