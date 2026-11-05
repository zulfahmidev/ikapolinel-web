import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/site/button';
import { Field } from '@/components/site/field';
import { PasswordInput } from '@/components/site/password-input';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Konfirmasi password" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="grid gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <Field
                            id="password"
                            label="Password"
                            error={errors.password}
                        >
                            <PasswordInput
                                name="password"
                                required
                                autoFocus
                                autoComplete="current-password"
                            />
                        </Field>

                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            Konfirmasi
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Konfirmasi password',
    description: 'Demi keamanan, masukkan password Anda sebelum melanjutkan.',
};
