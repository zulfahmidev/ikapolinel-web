import { Form, Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Field } from '@/components/site/field';
import { PasswordInput } from '@/components/site/password-input';
import { update } from '@/routes/settings/password';

type Props = {
    mustChangePassword: boolean;
    passwordRules: string;
};

export default function PasswordSettings({
    mustChangePassword,
    passwordRules,
}: Props) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('settings.password.title')} />

            <Card className="p-5 md:p-6">
                <h2 className="text-xl font-bold text-ink">
                    {t('settings.password.title')}
                </h2>
                <p className="mt-1 text-body">
                    {t('settings.password.description')}
                </p>

                {mustChangePassword && (
                    <Alert
                        variant="warning"
                        className="mt-6"
                        title={t('settings.password.must_change_title')}
                    >
                        {t('settings.password.must_change')}
                    </Alert>
                )}

                <Form
                    {...update.form()}
                    options={{ preserveScroll: true }}
                    resetOnSuccess
                    resetOnError={[
                        'password',
                        'password_confirmation',
                        'current_password',
                    ]}
                    className="mt-6 grid gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <Field
                                id="current_password"
                                label={t('settings.password.current')}
                                error={errors.current_password}
                            >
                                <PasswordInput
                                    name="current_password"
                                    required
                                    autoComplete="current-password"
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

                            <div>
                                <Button
                                    type="submit"
                                    className="w-full sm:w-auto"
                                    loading={processing}
                                >
                                    {t('settings.password.submit')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Card>
        </>
    );
}
