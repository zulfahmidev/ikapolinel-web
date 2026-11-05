import { Form, Head, usePage } from '@inertiajs/react';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Field } from '@/components/site/field';
import { TextInput } from '@/components/site/text-input';
import { update } from '@/routes/settings/account';
import { send } from '@/routes/verification';

export default function AccountSettings({ status }: { status?: string }) {
    const user = usePage().props.auth.user;

    if (!user) {
        return null;
    }

    return (
        <>
            <Head title="Akun" />

            <Card className="p-5 md:p-6">
                <h2 className="text-xl font-bold text-ink">Akun</h2>
                <p className="mt-1 text-body">
                    Perbarui nama dan alamat email akun Anda.
                </p>

                {user.email_verified_at === null && (
                    <Alert
                        variant="warning"
                        className="mt-6"
                        title="Email Anda belum diverifikasi."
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
                                        Kirim ulang email verifikasi
                                    </Button>
                                )}
                            </Form>
                        }
                    >
                        {status === 'verification-link-sent'
                            ? 'Tautan verifikasi baru sudah dikirim ke email Anda.'
                            : 'Klik tautan di email verifikasi, atau kirim ulang emailnya.'}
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
                                label="Nama lengkap"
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
                                label="Username"
                                hint={`Huruf kecil, angka, - atau _. Alamat profil Anda: ${window.location.origin}/alumni/${user.username ?? ''}`}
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
                                label="Email"
                                hint="Jika email diganti, Anda perlu memverifikasi email baru."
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
                                    Simpan
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </Card>
        </>
    );
}
