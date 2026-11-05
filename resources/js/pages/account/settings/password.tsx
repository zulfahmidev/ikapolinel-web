import { Form, Head } from '@inertiajs/react';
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
    return (
        <>
            <Head title="Password" />

            <Card className="p-5 md:p-6">
                <h2 className="text-xl font-bold text-ink">Password</h2>
                <p className="mt-1 text-body">
                    Gunakan password yang panjang dan tidak dipakai di tempat
                    lain.
                </p>

                {mustChangePassword && (
                    <Alert
                        variant="warning"
                        className="mt-6"
                        title="Ganti password Anda terlebih dahulu"
                    >
                        Akun ini masih memakai password awal. Demi keamanan,
                        buat password baru sebelum melanjutkan.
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
                                label="Password saat ini"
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
                                label="Password baru"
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
                                label="Konfirmasi password"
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
                                    Simpan password
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Card>
        </>
    );
}
