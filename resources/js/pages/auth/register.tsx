import { Form, Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { PasswordInput } from '@/components/site/password-input';
import { TextInput } from '@/components/site/text-input';
import { TextLink } from '@/components/site/text-link';
import { login } from '@/routes';
import { store } from '@/routes/register';

export default function Register({ passwordRules }: { passwordRules: string }) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('auth.register.title')} />

            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="grid gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <Field
                            id="name"
                            label={t('auth.fields.name')}
                            error={errors.name}
                        >
                            <TextInput
                                name="name"
                                required
                                autoFocus
                                autoComplete="name"
                            />
                        </Field>

                        <Field
                            id="email"
                            label={t('auth.fields.email')}
                            error={errors.email}
                        >
                            <TextInput
                                type="email"
                                name="email"
                                required
                                autoComplete="email"
                                inputMode="email"
                            />
                        </Field>

                        <Field
                            id="password"
                            label={t('auth.fields.password')}
                            error={errors.password}
                        >
                            <PasswordInput
                                name="password"
                                required
                                autoComplete="new-password"
                                passwordrules={passwordRules}
                            />
                        </Field>

                        <Field
                            id="password_confirmation"
                            label={t('auth.fields.password_confirmation')}
                            error={errors.password_confirmation}
                        >
                            <PasswordInput
                                name="password_confirmation"
                                required
                                autoComplete="new-password"
                                passwordrules={passwordRules}
                            />
                        </Field>

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            {t('auth.register.submit')}
                        </Button>

                        <p className="text-center text-sm text-body">
                            {t('auth.register.has_account')}{' '}
                            <TextLink href={login()}>{t('nav.login')}</TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'auth.register.title',
    description: 'auth.register.description',
};
