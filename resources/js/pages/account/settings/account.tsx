import { Form, Head, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Field } from '@/components/site/field';
import { TextInput } from '@/components/site/text-input';
import { update } from '@/routes/settings/account';
import { send } from '@/routes/verification';

export default function AccountSettings({ status }: { status?: string }) {
    const { t } = useLaravelReactI18n();
    const user = usePage().props.auth.user;

    if (!user) {
        return null;
    }

    return (
        <>
            <Head title={t('settings.account.title')} />

            <Card className="p-5 md:p-6">
                <h2 className="text-xl font-bold text-ink">
                    {t('settings.account.title')}
                </h2>
                <p className="mt-1 text-body">
                    {t('settings.account.description')}
                </p>

                {user.email_verified_at === null && (
                    <Alert
                        variant="warning"
                        className="mt-6"
                        title={t('settings.account.unverified')}
                        action={
                            <Form
                                {...send.form()}
                                options={{ preserveScroll: true }}
                            >
                                {({ processing }) => (
                                    <Button
                                        type="submit"
                                        variant="outline"
                                        size="sm"
                                        loading={processing}
                                    >
                                        {t('auth.verify.resend')}
                                    </Button>
                                )}
                            </Form>
                        }
                    >
                        {status === 'verification-link-sent'
                            ? t('auth.verify.sent')
                            : t('settings.account.unverified_hint')}
                    </Alert>
                )}

                <Form
                    {...update.form()}
                    options={{ preserveScroll: true }}
                    className="mt-6 grid gap-5"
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
                                    defaultValue={user.name}
                                    required
                                    autoComplete="name"
                                />
                            </Field>

                            <Field
                                id="username"
                                label={t('settings.account.username')}
                                hint={t('settings.account.username_hint', {
                                    url: `${window.location.origin}/alumni/${user.username ?? ''}`,
                                })}
                                error={errors.username}
                            >
                                <TextInput
                                    name="username"
                                    defaultValue={user.username ?? ''}
                                    required
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    pattern="[a-z0-9]+([\-_][a-z0-9]+)*"
                                    minLength={3}
                                    maxLength={30}
                                />
                            </Field>

                            <Field
                                id="email"
                                label={t('auth.fields.email')}
                                hint={t('settings.account.email_hint')}
                                error={errors.email}
                            >
                                <TextInput
                                    type="email"
                                    name="email"
                                    defaultValue={user.email}
                                    required
                                    autoComplete="email"
                                    inputMode="email"
                                />
                            </Field>

                            <div>
                                <Button
                                    type="submit"
                                    className="w-full sm:w-auto"
                                    loading={processing}
                                >
                                    {t('common.save')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Card>
        </>
    );
}
