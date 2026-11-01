import { Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';

// Placeholder for "Profil Saya" (the user's home page); built out in Task 6.
export default function Profile() {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('profile.title')} />
            <div className="px-4 py-6">
                <h1 className="text-2xl font-bold text-ink">
                    {t('profile.title')}
                </h1>
            </div>
        </>
    );
}
