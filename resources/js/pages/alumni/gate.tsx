import { Link } from '@inertiajs/react';
import { BadgeCheck, Lock, UsersRound } from 'lucide-react';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { SeoHead } from '@/components/site/seo-head';
import { login, register } from '@/routes';
import { show as profileShow } from '@/routes/profile';

type Props = {
    reason: 'guest' | 'unverified';
    alumniStatus: string | null;
};

/** Invitation shown instead of the directory to guests and unverified users. */
export default function AlumniGate({ reason, alumniStatus }: Props) {
    const pending = alumniStatus === 'pending';

    return (
        <>
            <SeoHead title="Direktori Alumni" noindex />
            <section className="bg-ink">
                <Container className="flex flex-col items-start gap-6 py-16 md:py-24">
                    <span className="grid size-14 place-items-center rounded-full bg-primary text-ink">
                        <UsersRound
                            className="size-7"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                    </span>
                    <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-background md:text-5xl">
                        Direktori khusus{' '}
                        <span className="text-primary">
                            alumni terverifikasi
                        </span>
                    </h1>
                    <p className="max-w-2xl text-lg text-surface">
                        {reason === 'guest'
                            ? 'Masuk atau daftar untuk melengkapi profil dan mengajukan verifikasi alumni. Setelah terverifikasi, Anda dapat menemukan teman seangkatan dan seprodi.'
                            : pending
                              ? 'Pengajuan verifikasi Anda sedang menunggu rekomendasi. Direktori terbuka setelah Anda terverifikasi.'
                              : 'Ajukan verifikasi alumni dari halaman Profil Saya. Setelah terverifikasi, direktori alumni terbuka untuk Anda.'}
                    </p>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        {reason === 'guest' ? (
                            <>
                                <Button asChild size="lg">
                                    <Link href={register()}>Daftar</Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="border-background text-background hover:bg-body"
                                >
                                    <Link href={login()}>Masuk</Link>
                                </Button>
                            </>
                        ) : (
                            <Button asChild size="lg">
                                <Link href={profileShow()}>
                                    {pending
                                        ? 'Lihat status pengajuan'
                                        : 'Ajukan verifikasi'}
                                </Link>
                            </Button>
                        )}
                    </div>
                </Container>
            </section>
            <Container className="grid gap-6 py-12 md:grid-cols-2 md:py-16">
                <div className="flex gap-4">
                    <BadgeCheck
                        className="size-6 shrink-0 text-ink"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <div>
                        <h2 className="font-bold text-ink">
                            Kenapa harus terverifikasi?
                        </h2>
                        <p className="text-body">
                            Agar data alumni hanya dilihat oleh sesama alumni
                            PNL yang sudah dikonfirmasi.
                        </p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <Lock
                        className="size-6 shrink-0 text-ink"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <div>
                        <h2 className="font-bold text-ink">
                            Privasi tetap terjaga
                        </h2>
                        <p className="text-body">
                            NIM dan tanggal lahir tidak pernah ditampilkan;
                            email dan nomor HP hanya terlihat bila pemiliknya
                            mengizinkan.
                        </p>
                    </div>
                </div>
            </Container>
        </>
    );
}
