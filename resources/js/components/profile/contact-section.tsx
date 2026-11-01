import { useLaravelReactI18n } from 'laravel-react-i18n';
import { AtSign, Globe, Link2, Mail, Phone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { ContactEditModal } from '@/components/profile/contact-edit-modal';
import { SectionCard } from '@/components/profile/section-card';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import type { ProfileData } from '@/types';

type Row = {
    key: string;
    icon: LucideIcon;
    label: string;
    value: string;
    href: string;
    external?: boolean;
};

/** Hostname + path without the scheme, for display. */
const shortUrl = (url: string) =>
    url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

export function ContactSection({
    profile,
    editable = false,
}: {
    profile: ProfileData;
    editable?: boolean;
}) {
    const { t } = useLaravelReactI18n();
    const [open, setOpen] = useState(false);

    const rows: Row[] = [
        ...(profile.email
            ? [
                  {
                      key: 'email',
                      icon: Mail,
                      label: t('profile.fields.email'),
                      value: profile.email,
                      href: `mailto:${profile.email}`,
                  },
              ]
            : []),
        ...(profile.phone
            ? [
                  {
                      key: 'phone',
                      icon: Phone,
                      label: t('profile.fields.phone'),
                      value: profile.phone,
                      href: `tel:${profile.phone.replace(/[^\d+]/g, '')}`,
                  },
              ]
            : []),
        ...(profile.linkedin_url
            ? [
                  {
                      key: 'linkedin',
                      icon: Link2,
                      label: t('profile.fields.linkedin_url'),
                      value: shortUrl(profile.linkedin_url),
                      href: profile.linkedin_url,
                      external: true,
                  },
              ]
            : []),
        ...(profile.website_url
            ? [
                  {
                      key: 'website',
                      icon: Globe,
                      label: t('profile.fields.website_url'),
                      value: shortUrl(profile.website_url),
                      href: profile.website_url,
                      external: true,
                  },
              ]
            : []),
        ...Object.entries(profile.social_links).map(([network, url]) => ({
            key: network,
            icon: AtSign,
            label: t(`profile.social.${network}`),
            value: shortUrl(url),
            href: url,
            external: true,
        })),
    ];

    if (!editable && rows.length === 0) {
        return null;
    }

    return (
        <SectionCard
            title={t('profile.contact.title')}
            onEdit={editable ? () => setOpen(true) : undefined}
        >
            {rows.length > 0 ? (
                <ul className="flex flex-col gap-1">
                    {rows.map((row) => (
                        <li key={row.key}>
                            <a
                                href={row.href}
                                {...(row.external
                                    ? {
                                          target: '_blank',
                                          rel: 'noopener noreferrer nofollow',
                                      }
                                    : {})}
                                className="flex min-h-11 items-center gap-3 rounded-lg text-ink hover:underline"
                            >
                                <row.icon
                                    className="size-5 shrink-0 text-body"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                <span className="flex min-w-0 flex-col">
                                    <span className="text-xs text-body">
                                        {row.label}
                                    </span>
                                    <span className="truncate font-medium">
                                        {row.value}
                                    </span>
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={Phone}
                    title={t('profile.contact.empty')}
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(true)}
                        >
                            {t('profile.contact.add')}
                        </Button>
                    }
                />
            )}
            {editable && (
                <ContactEditModal
                    profile={profile}
                    open={open}
                    onOpenChange={setOpen}
                />
            )}
        </SectionCard>
    );
}
