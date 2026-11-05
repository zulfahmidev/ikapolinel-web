import { Form, Head } from '@inertiajs/react';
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
    return (
        <>
            <Head title="Buat password baru" />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
                className="grid gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <Field id="email" label="Email" error={errors.email}>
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
                            label="Password baru"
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

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            Simpan password baru
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

ResetPassword.layout = {
    title: 'Buat password baru',
    description: 'Masukkan password baru untuk akun Anda.',
};
