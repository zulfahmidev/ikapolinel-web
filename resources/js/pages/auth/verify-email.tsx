import { Form, Head, Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { textLinkClasses } from '@/components/site/text-link';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('auth.verify.title')} />

            {status === 'verification-link-sent' && (
                <Alert variant="success" className="mb-6">
                    {t('auth.verify.sent')}
                </Alert>
            )}

            <Form {...send.form()} className="grid gap-4">
                {({ processing }) => (
                    <>
                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            {t('auth.verify.resend')}
                        </Button>
                        <Link
                            href={logout()}
                            as="button"
                            className={`${textLinkClasses} mx-auto min-h-11 text-sm`}
                        >
                            {t('nav.logout')}
                        </Link>
                    </>
                )}
            </Form>
        </>
    );
}

VerifyEmail.layout = {
    title: 'auth.verify.title',
    description: 'auth.verify.description',
};
