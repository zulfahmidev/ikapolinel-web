import { Form, Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { TextInput } from '@/components/site/text-input';
import { TextLink } from '@/components/site/text-link';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('auth.forgot.title')} />

            {status && (
                <Alert variant="success" className="mb-6">
                    {status}
                </Alert>
            )}

            <Form {...email.form()} className="grid gap-5">
                {({ processing, errors }) => (
                    <>
                        <Field
                            id="email"
                            label={t('auth.fields.email')}
                            error={errors.email}
                        >
                            <TextInput
                                type="email"
                                name="email"
                                required
                                autoFocus
                                autoComplete="email"
                                inputMode="email"
                            />
                        </Field>

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            {t('auth.forgot.submit')}
                        </Button>

                        <p className="text-center text-sm text-body">
                            {t('auth.forgot.back')}{' '}
                            <TextLink href={login()}>{t('nav.login')}</TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

ForgotPassword.layout = {
    title: 'auth.forgot.title',
    description: 'auth.forgot.description',
};
