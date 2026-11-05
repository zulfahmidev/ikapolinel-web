import { Form, Head } from '@inertiajs/react';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { TextInput } from '@/components/site/text-input';
import { TextLink } from '@/components/site/text-link';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa password" />

            {status && (
                <Alert variant="success" className="mb-6">
                    {status}
                </Alert>
            )}

            <Form {...email.form()} className="grid gap-5">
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

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            Kirim tautan reset password
                        </Button>

                        <p className="text-center text-sm text-body">
                            Ingat password Anda?{' '}
                            <TextLink href={login()}>Masuk</TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa password',
    description:
        'Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat password baru.',
};
