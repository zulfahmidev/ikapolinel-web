import { Form, Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { PasswordInput } from '@/components/site/password-input';
import { TextInput } from '@/components/site/text-input';
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

export default function ResetPassword({ token, email, passwordRules }: Props) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('auth.reset.title')} />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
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
                                value={email}
                                readOnly
                                autoComplete="email"
                            />
                        </Field>

                        <Field
                            id="password"
                            label={t('auth.fields.new_password')}
                            error={errors.password}
                        >
                            <PasswordInput
                                name="password"
                                required
                                autoFocus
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
                            {t('auth.reset.submit')}
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

ResetPassword.layout = {
    title: 'auth.reset.title',
    description: 'auth.reset.description',
};
