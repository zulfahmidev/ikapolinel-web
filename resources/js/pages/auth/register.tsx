import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { PasswordInput } from '@/components/site/password-input';
import { TextInput } from '@/components/site/text-input';
import { TextLink } from '@/components/site/text-link';
import { login } from '@/routes';
import { store } from '@/routes/register';

export default function Register({ passwordRules }: { passwordRules: string }) {
    return (
        <>
            <Head title="Buat akun" />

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
                            label="Nama lengkap"
                            error={errors.name}
                        >
                            <TextInput
                                name="name"
                                required
                                autoFocus
                                autoComplete="name"
                            />
                        </Field>

                        <Field id="email" label="Email" error={errors.email}>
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
                            label="Password"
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

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            Daftar
                        </Button>

                        <p className="text-center text-sm text-body">
                            Sudah punya akun?{' '}
                            <TextLink href={login()}>Masuk</TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'Buat akun',
    description:
        'Daftar untuk melengkapi profil dan mengajukan verifikasi alumni.',
};
