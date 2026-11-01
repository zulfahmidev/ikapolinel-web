import { Form, Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Checkbox } from '@/components/site/checkbox';
import { Field } from '@/components/site/field';
import { PasswordInput } from '@/components/site/password-input';
import { TextInput } from '@/components/site/text-input';
import { TextLink } from '@/components/site/text-link';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('auth.login.title')} />

            {status && (
                <Alert variant="success" className="mb-6">
                    {status}
                </Alert>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="grid gap-5"
            >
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

                        <Field
                            id="password"
                            label={t('auth.fields.password')}
                            error={errors.password}
                            labelAction={
                                canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="text-sm"
                                    >
                                        {t('auth.login.forgot')}
                                    </TextLink>
                                )
                            }
                        >
                            <PasswordInput
                                name="password"
                                required
                                autoComplete="current-password"
                            />
                        </Field>

                        <Checkbox
                            id="remember"
                            name="remember"
                            label={t('auth.login.remember')}
                        />

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            {t('auth.login.submit')}
                        </Button>

                        <p className="text-center text-sm text-body">
                            {t('auth.login.no_account')}{' '}
                            <TextLink href={register()}>
                                {t('nav.register')}
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'auth.login.title',
    description: 'auth.login.description',
};
