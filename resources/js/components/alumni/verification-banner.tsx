import { Link, usePage } from '@inertiajs/react';
import { GraduationCap, PartyPopper, X } from 'lucide-react';
import { useState } from 'react';
import { RecommenderEmailModal } from '@/components/alumni/recommender-email-modal';
import { Alert } from '@/components/site/alert';
import { Avatar } from '@/components/site/avatar';
import { Badge } from '@/components/site/badge';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { IconButton } from '@/components/site/icon-button';
import { ProgressBar } from '@/components/site/progress-bar';
import { formatDate } from '@/lib/utils';
import type { ApplicantRequest, VerificationData } from '@/types';

/** "Baru terverifikasi" shows for 30 days after verification until closed. */
const RECENT_DAYS = 30;

const dismissKey = (userId: number) =>
    `ikapnl.verified-card-dismissed.${userId}`;

function readDismissed(userId: number): boolean {
    try {
        return window.localStorage.getItem(dismissKey(userId)) === '1';
    } catch {
        return false;
    }
}

const statusBadge: Record<
    ApplicantRequest['display_status'],
    'success' | 'warning' | 'neutral'
> = {
    approved: 'success',
    pending: 'warning',
    unavailable: 'neutral',
};

const statusLabel: Record<ApplicantRequest['display_status'], string> = {
    approved: 'Sudah merekomendasikan',
    pending: 'Belum merespons',
    unavailable: 'Tidak dapat merekomendasikan',
};

/**
 * Verification status card on Profil Saya (DESIGN.md 3.5): PNL education
 * missing, ready to apply, pending, newly verified, rejected or revoked.
 */
export function VerificationBanner({
    verification,
    onCompletePnl,
}: {
    verification: VerificationData;
    /** Opens the "Pendidikan di PNL" modal. */
    onCompletePnl: () => void;
}) {
    const userId = usePage().props.auth.user?.id ?? 0;
    const [modal, setModal] = useState<'submit' | 'add' | null>(null);
    const [dismissed, setDismissed] = useState(() => readDismissed(userId));
    const { status } = verification;

    const emailModal = modal && (
        <RecommenderEmailModal
            open
            onOpenChange={(open) => !open && setModal(null)}
            mode={modal}
            minimum={modal === 'submit' ? verification.minimum_emails : 1}
            maximum={
                modal === 'submit'
                    ? verification.max_active
                    : verification.slots_left
            }
        />
    );

    if (status === 'verified') {
        const recent =
            verification.verified_at !== null &&
            Date.now() - new Date(verification.verified_at).getTime() <
                RECENT_DAYS * 86_400_000;

        if (!recent || dismissed) {
            return null;
        }

        return (
            <Card className="relative flex flex-col gap-4 border-primary bg-primary p-5 md:p-6">
                <IconButton
                    icon={X}
                    label="Tutup"
                    className="absolute top-2 right-2 hover:bg-primary-dark"
                    onClick={() => {
                        setDismissed(true);
                        try {
                            window.localStorage.setItem(
                                dismissKey(userId),
                                '1',
                            );
                        } catch {
                            // Private mode: the card simply shows again next time.
                        }
                    }}
                />
                <div className="flex items-start gap-3 pr-10">
                    <PartyPopper
                        className="mt-0.5 size-6 shrink-0 text-ink"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <div>
                        <h2 className="text-lg font-bold text-ink">
                            Selamat! Anda kini Alumni Terverifikasi.
                        </h2>
                        <p className="text-ink">
                            Direktori dan jejaring alumni PNL kini terbuka untuk
                            Anda.
                        </p>
                    </div>
                </div>
                <div>
                    <Button asChild variant="dark">
                        <Link href="/alumni">Jelajahi Direktori Alumni</Link>
                    </Button>
                </div>
            </Card>
        );
    }

    if (status === 'revoked') {
        return (
            <Alert
                variant="warning"
                title="Status alumni dicabut"
                action={
                    verification.contact_email ? (
                        <Button asChild variant="outline" size="sm">
                            <a href={`mailto:${verification.contact_email}`}>
                                Hubungi Admin
                            </a>
                        </Button>
                    ) : undefined
                }
            >
                Status alumni terverifikasi Anda telah dicabut oleh admin.
                Hubungi admin untuk informasi lebih lanjut.
            </Alert>
        );
    }

    if (!verification.has_pnl_education) {
        return (
            <Card className="flex flex-col gap-4 bg-surface p-5 sm:flex-row sm:items-center">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-background text-ink">
                    <GraduationCap
                        className="size-6"
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                </span>
                <p className="flex-1 text-ink">
                    Lengkapi data pendidikan di PNL untuk mengajukan verifikasi
                    alumni.
                </p>
                <Button variant="outline" onClick={onCompletePnl}>
                    Lengkapi Data
                </Button>
            </Card>
        );
    }

    if (status === 'pending') {
        const percent = Math.min(
            100,
            Math.round(
                (verification.approved_count / verification.required) * 100,
            ),
        );

        return (
            <Card className="flex flex-col gap-5 p-5 md:p-6">
                <div className="flex flex-col gap-2">
                    <h2 className="text-lg font-bold text-ink">
                        Menunggu rekomendasi
                    </h2>
                    <p className="text-body">
                        {String(verification.approved_count)} dari{' '}
                        {String(verification.required)} rekomendasi diterima
                    </p>
                    <ProgressBar
                        value={percent}
                        label={`${String(verification.approved_count)} dari ${String(verification.required)} rekomendasi diterima`}
                    />
                </div>
                <ul className="flex flex-col divide-y divide-border">
                    {verification.requests.map((request) => (
                        <li
                            key={request.id}
                            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                        >
                            <Avatar
                                src={request.recommender.avatar_url}
                                name={request.recommender.name}
                                size="sm"
                            />
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <span className="truncate font-semibold text-ink">
                                    {request.recommender.name}
                                </span>
                                <span className="truncate text-sm text-body">
                                    {request.recommender.email}
                                </span>
                                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <Badge
                                        variant={
                                            statusBadge[request.display_status]
                                        }
                                    >
                                        {statusLabel[request.display_status]}
                                    </Badge>
                                    {request.display_status === 'pending' && (
                                        <span className="text-xs text-body">
                                            Berlaku sampai{' '}
                                            {formatDate(request.expires_at)}
                                        </span>
                                    )}
                                </span>
                            </div>
                            {request.display_status === 'unavailable' &&
                                verification.can_add && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setModal('add')}
                                    >
                                        Ganti
                                    </Button>
                                )}
                        </li>
                    ))}
                </ul>
                {verification.can_add && (
                    <div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setModal('add')}
                        >
                            Tambah perekomendasi
                        </Button>
                    </div>
                )}
                <p className="text-sm text-body">
                    Beri tahu mereka agar login ke website IKAPNL untuk
                    memberikan rekomendasi.
                </p>
                {emailModal}
            </Card>
        );
    }

    // unverified or rejected with complete PNL education: ready to apply.
    return (
        <>
            {status === 'rejected' && (
                <Alert
                    variant="warning"
                    title="Pengajuan verifikasi ditolak"
                    className="mb-4"
                >
                    Admin menolak pengajuan Anda. Periksa kembali data
                    Pendidikan di PNL, lalu ajukan ulang dengan alumni lain yang
                    mengenal Anda.
                </Alert>
            )}
            <Card className="flex flex-col gap-4 border-l-4 border-l-primary p-5 sm:flex-row sm:items-center md:p-6">
                <div className="flex-1">
                    <h2 className="text-lg font-bold text-ink">
                        Verifikasi status alumni Anda
                    </h2>
                    <p className="text-body">
                        Verifikasi status alumni Anda untuk mengakses direktori
                        & jejaring alumni.
                    </p>
                </div>
                <Button
                    onClick={() => setModal('submit')}
                    disabled={!verification.can_apply}
                >
                    {status === 'rejected'
                        ? 'Ajukan Ulang'
                        : 'Ajukan Verifikasi'}
                </Button>
            </Card>
            {emailModal}
        </>
    );
}
