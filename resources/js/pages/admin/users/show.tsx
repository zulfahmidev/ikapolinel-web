import { Head } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { AlumniActions } from '@/components/admin/alumni-actions';
import type { AlumniActionFlags } from '@/components/admin/alumni-actions';
import { PageHeader } from '@/components/admin/page-header';
import { RecommendationHistory } from '@/components/admin/recommendation-history';
import type { AdminRecommendationRequest } from '@/components/admin/recommendation-history';
import { StatusBadge } from '@/components/admin/status-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useInitials } from '@/hooks/use-initials';
import { formatDate } from '@/lib/utils';
import admin from '@/routes/admin';
import { show as alumniShow } from '@/routes/alumni';
import type { ProfileData } from '@/types';
import { genderLabels, studyLevelLabels } from '@/lib/labels';

const verifiedVia: Record<string, string> = {
    recommendation: 'lewat rekomendasi',
    admin: 'oleh admin',
};

type Props = {
    profile: ProfileData;
    account: {
        email: string;
        email_verified_at: string | null;
        roles: string[];
        created_at: string | null;
        submitted_at: string | null;
        verified_at: string | null;
        verified_via: string | null;
    };
    requests: AdminRecommendationRequest[];
    actions: AlumniActionFlags;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="grid gap-1 py-2 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-sm break-words text-ink">{children || '—'}</dd>
        </div>
    );
}

export default function UserShow({
    profile,
    account,
    requests,
    actions,
}: Props) {
    const getInitials = useInitials();
    const pnl = profile.pnl_education;
    const status = profile.alumni_status ?? 'unverified';

    return (
        <>
            <Head title={profile.name} />
            <PageHeader
                title={profile.name}
                description={`@${profile.username}`}
                actions={
                    <Button variant="outline" className="h-11 md:h-9" asChild>
                        <a
                            href={alumniShow.url(profile.username)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <ExternalLink />
                            Lihat profil
                        </a>
                    </Button>
                }
            />

            <div className="flex min-w-0 flex-col gap-6">
                <Card className="gap-4 py-5">
                    <CardHeader className="flex flex-row items-center gap-4 px-5">
                        <Avatar className="size-16">
                            {profile.photo_url && (
                                <AvatarImage src={profile.photo_url} alt="" />
                            )}
                            <AvatarFallback className="bg-primary text-lg font-bold text-ink">
                                {getInitials(profile.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <CardTitle className="text-lg">
                                {profile.name}
                            </CardTitle>
                            {profile.headline && (
                                <p className="text-sm text-muted-foreground">
                                    {profile.headline}
                                </p>
                            )}
                            <div className="mt-2 flex flex-wrap gap-1">
                                <StatusBadge status={status} />
                                {account.roles.map((role) => (
                                    <StatusBadge key={role} status={role} />
                                ))}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-5">
                        <dl className="divide-y divide-border">
                            <Row label="Email">
                                {account.email}{' '}
                                {account.email_verified_at ? (
                                    <Badge variant="outline" className="ml-1">
                                        terverifikasi
                                    </Badge>
                                ) : (
                                    <Badge
                                        variant="outline"
                                        className="ml-1 text-destructive"
                                    >
                                        belum diverifikasi
                                    </Badge>
                                )}
                            </Row>
                            <Row label="No. HP/WhatsApp">{profile.phone}</Row>
                            <Row label="Kota domisili">
                                {[profile.city, profile.province]
                                    .filter(Boolean)
                                    .join(', ')}
                            </Row>
                            <Row label="Jenis kelamin">
                                {profile.gender
                                    ? genderLabels[profile.gender]
                                    : null}
                            </Row>
                            <Row label="Tanggal lahir">
                                {profile.birth_date
                                    ? formatDate(profile.birth_date)
                                    : null}
                            </Row>
                            <Row label="Terdaftar">
                                {formatDate(account.created_at)}
                            </Row>
                        </dl>
                    </CardContent>
                </Card>

                <Card className="gap-4 py-5">
                    <CardHeader className="px-5">
                        <CardTitle>Pendidikan di PNL</CardTitle>
                    </CardHeader>
                    <CardContent className="px-5">
                        <AlumniActions
                            userId={profile.id}
                            userName={profile.name}
                            actions={actions}
                        />
                    </CardContent>
                    <CardContent className="px-5">
                        {pnl ? (
                            <dl className="divide-y divide-border">
                                <Row label="Jurusan">{pnl.major}</Row>
                                <Row label="Program studi">
                                    {pnl.study_program} (
                                    {studyLevelLabels[pnl.level]})
                                </Row>
                                <Row label="Tahun masuk">{pnl.entry_year}</Row>
                                <Row label="Tahun lulus">
                                    {pnl.graduation_year}
                                </Row>
                                <Row label="NIM">{profile.nim}</Row>
                                <Row label="Diajukan">
                                    {account.submitted_at
                                        ? formatDate(account.submitted_at)
                                        : null}
                                </Row>
                                <Row label="Terverifikasi">
                                    {account.verified_at
                                        ? `${formatDate(account.verified_at)}${account.verified_via ? ` · ${verifiedVia[account.verified_via]}` : ''}`
                                        : null}
                                </Row>
                            </dl>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Pendidikan di PNL belum diisi.
                            </p>
                        )}
                    </CardContent>
                </Card>

                {requests.length > 0 && (
                    <Card className="gap-4 py-5">
                        <CardHeader className="px-5">
                            <CardTitle>Perekomendasi</CardTitle>
                        </CardHeader>
                        <CardContent className="px-5">
                            <RecommendationHistory requests={requests} />
                        </CardContent>
                    </Card>
                )}

                <Card className="gap-4 py-5">
                    <CardHeader className="px-5">
                        <CardTitle>Pengalaman Kerja</CardTitle>
                    </CardHeader>
                    <CardContent className="px-5">
                        {profile.work_experiences.length > 0 ? (
                            <ul className="flex flex-col gap-3 text-sm">
                                {profile.work_experiences.map((e) => (
                                    <li key={e.id}>
                                        <p className="font-medium text-ink">
                                            {e.title} · {e.company}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {e.start_date} –{' '}
                                            {e.is_current
                                                ? 'Sekarang'
                                                : e.end_date}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">—</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

UserShow.layout = {
    breadcrumbs: [{ title: 'Pengguna', href: admin.users.index.url() }],
};
