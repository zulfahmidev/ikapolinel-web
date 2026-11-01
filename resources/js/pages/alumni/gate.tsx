import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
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
    const { t } = useLaravelReactI18n();
    const pending = alumniStatus === 'pending';

    return (
        <>
            <SeoHead title={t('directory.title')} noindex />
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
                        {t('directory.gate.title_before')}{' '}
                        <span className="text-primary">
                            {t('directory.gate.title_highlight')}
                        </span>
                    </h1>
                    <p className="max-w-2xl text-lg text-surface">
                        {reason === 'guest'
                            ? t('directory.gate.guest_text')
                            : pending
                              ? t('directory.gate.pending_text')
                              : t('directory.gate.unverified_text')}
                    </p>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        {reason === 'guest' ? (
                            <>
                                <Button asChild size="lg">
                                    <Link href={register()}>
                                        {t('directory.gate.register')}
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="border-background text-background hover:bg-body"
                                >
                                    <Link href={login()}>
                                        {t('directory.gate.login')}
                                    </Link>
                                </Button>
                            </>
                        ) : (
                            <Button asChild size="lg">
                                <Link href={profileShow()}>
                                    {pending
                                        ? t('directory.gate.see_status')
                                        : t('directory.gate.apply')}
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
                            {t('directory.gate.why_title')}
                        </h2>
                        <p className="text-body">
                            {t('directory.gate.why_text')}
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
                            {t('directory.gate.privacy_title')}
                        </h2>
                        <p className="text-body">
                            {t('directory.gate.privacy_text')}
                        </p>
                    </div>
                </div>
            </Container>
        </>
    );
}
