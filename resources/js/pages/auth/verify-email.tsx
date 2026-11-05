import { Form, Head, Link } from '@inertiajs/react';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { textLinkClasses } from '@/components/site/text-link';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <>
            <Head title="Verifikasi email" />

            {status === 'verification-link-sent' && (
                <Alert variant="success" className="mb-6">
                    Tautan verifikasi baru sudah dikirim ke email Anda.
                </Alert>
            )}

            <Form {...send.form()} className="grid gap-4">
                {({ processing }) => (
                    <>
                        <Button
                            type="submit"
                            className="w-full"
                            loading={processing}
                        >
                            Kirim ulang email verifikasi
                        </Button>
                        <Link
                            href={logout()}
                            as="button"
                            className={`${textLinkClasses} mx-auto min-h-11 text-sm`}
                        >
                            Keluar
                        </Link>
                    </>
                )}
            </Form>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Verifikasi email',
    description:
        'Klik tautan verifikasi yang kami kirim ke email Anda untuk melanjutkan.',
};
