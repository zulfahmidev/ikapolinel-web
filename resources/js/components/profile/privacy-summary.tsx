import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Card } from '@/components/site/card';
import { edit as privacyEdit } from '@/routes/settings/privacy';
import type { ProfileData } from '@/types';

/** Who can see the email and phone, and whether the user is in the directory. */
export function PrivacySummary({
    visibility,
}: {
    visibility: NonNullable<ProfileData['visibility']>;
}) {
    const { t } = useLaravelReactI18n();
    const rows = [
        {
            label: t('profile.privacy.email'),
            value: visibility.show_email
                ? t('profile.privacy.shown')
                : t('profile.privacy.hidden'),
        },
        {
            label: t('profile.privacy.phone'),
            value: visibility.show_phone
                ? t('profile.privacy.shown')
                : t('profile.privacy.hidden'),
        },
        {
            label: t('profile.privacy.directory'),
            value: visibility.show_in_directory
                ? t('profile.privacy.listed')
                : t('profile.privacy.unlisted'),
        },
    ];

    return (
        <Card className="flex flex-col gap-3 p-5">
            <h2 className="font-bold text-ink">{t('profile.privacy.title')}</h2>
            <dl className="flex flex-col gap-2 text-sm">
                {rows.map((row) => (
                    <div key={row.label} className="flex justify-between gap-3">
                        <dt className="text-body">{row.label}</dt>
                        <dd className="text-right font-medium text-ink">
                            {row.value}
                        </dd>
                    </div>
                ))}
            </dl>
            <Link
                href={privacyEdit()}
                className="inline-flex min-h-11 items-center self-start font-semibold text-ink underline decoration-primary decoration-2 underline-offset-4"
            >
                {t('profile.privacy.manage')}
            </Link>
        </Card>
    );
}
