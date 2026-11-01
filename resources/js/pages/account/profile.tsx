import { Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Container } from '@/components/site/container';
import { SectionHeading } from '@/components/site/section-heading';

// Placeholder for "Profil Saya" (the user's home page); built out in Task 6.
export default function Profile() {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('profile.title')} />
            <Container className="py-8 md:py-12">
                <SectionHeading as="h1" title={t('profile.title')} />
            </Container>
        </>
    );
}
