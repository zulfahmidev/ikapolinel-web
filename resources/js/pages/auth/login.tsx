import { Form, Head } from '@inertiajs/react';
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
    return (
        <>
            <Head title="Masuk ke akun Anda" />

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
                        <Field id="email" label="Email" error={errors.email}>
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
                            label="Password"
                            error={errors.password}
                            labelAction={
                                canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="text-sm"
                                    >
                                        Lupa password?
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
                            label="Ingat saya"
                        />

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            Masuk
                        </Button>

                        <p className="text-center text-sm text-body">
                            Belum punya akun?{' '}
                            <TextLink href={register()}>Daftar</TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Masuk ke akun Anda',
    description: 'Masukkan email dan password yang Anda daftarkan.',
};
