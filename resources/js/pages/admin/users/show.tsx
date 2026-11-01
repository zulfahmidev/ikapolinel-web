import { Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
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
    history: {
        id: number;
        action: string;
        actor: string | null;
        properties: Record<string, unknown> | null;
        created_at: string | null;
    }[];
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
    history,
    requests,
    actions,
}: Props) {
    const { t } = useLaravelReactI18n();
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
                            {t('admin.users.view_profile')}
                        </a>
                    </Button>
                }
            />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="flex min-w-0 flex-col gap-6">
                    <Card className="gap-4 py-5">
                        <CardHeader className="flex flex-row items-center gap-4 px-5">
                            <Avatar className="size-16">
                                {profile.photo_url && (
                                    <AvatarImage
                                        src={profile.photo_url}
                                        alt=""
                                    />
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
                                <Row label={t('admin.users.email')}>
                                    {account.email}{' '}
                                    {account.email_verified_at ? (
                                        <Badge
                                            variant="outline"
                                            className="ml-1"
                                        >
                                            {t('admin.users.email_verified')}
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="outline"
                                            className="ml-1 text-destructive"
                                        >
                                            {t('admin.users.email_unverified')}
                                        </Badge>
                                    )}
                                </Row>
                                <Row label={t('profile.fields.phone')}>
                                    {profile.phone}
                                </Row>
                                <Row label={t('profile.fields.city')}>
                                    {[profile.city, profile.province]
                                        .filter(Boolean)
                                        .join(', ')}
                                </Row>
                                <Row label={t('profile.fields.gender')}>
                                    {profile.gender
                                        ? t(`enums.gender.${profile.gender}`)
                                        : null}
                                </Row>
                                <Row label={t('profile.fields.birth_date')}>
                                    {profile.birth_date
                                        ? formatDate(profile.birth_date)
                                        : null}
                                </Row>
                                <Row label={t('admin.users.registered_at')}>
                                    {formatDate(account.created_at)}
                                </Row>
                            </dl>
                        </CardContent>
                    </Card>

                    <Card className="gap-4 py-5">
                        <CardHeader className="px-5">
                            <CardTitle>{t('profile.pnl.title')}</CardTitle>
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
                                    <Row label={t('profile.fields.major_id')}>
                                        {pnl.major}
                                    </Row>
                                    <Row
                                        label={t(
                                            'profile.fields.study_program_id',
                                        )}
                                    >
                                        {pnl.study_program} (
                                        {t(`enums.study_level.${pnl.level}`)})
                                    </Row>
                                    <Row label={t('profile.fields.entry_year')}>
                                        {pnl.entry_year}
                                    </Row>
                                    <Row
                                        label={t(
                                            'profile.fields.graduation_year',
                                        )}
                                    >
                                        {pnl.graduation_year}
                                    </Row>
                                    <Row label={t('profile.fields.nim')}>
                                        {profile.nim}
                                    </Row>
                                    <Row label={t('admin.users.submitted_at')}>
                                        {account.submitted_at
                                            ? formatDate(account.submitted_at)
                                            : null}
                                    </Row>
                                    <Row label={t('admin.users.verified_at')}>
                                        {account.verified_at
                                            ? `${formatDate(account.verified_at)}${account.verified_via ? ` · ${t(`admin.users.verified_via.${account.verified_via}`)}` : ''}`
                                            : null}
                                    </Row>
                                </dl>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    {t('admin.users.no_pnl')}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {requests.length > 0 && (
                        <Card className="gap-4 py-5">
                            <CardHeader className="px-5">
                                <CardTitle>
                                    {t('admin.alumni.recommenders')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-5">
                                <RecommendationHistory requests={requests} />
                            </CardContent>
                        </Card>
                    )}

                    <Card className="gap-4 py-5">
                        <CardHeader className="px-5">
                            <CardTitle>
                                {t('profile.experience.title')}
                            </CardTitle>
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
                                                    ? t(
                                                          'profile.experience.present',
                                                      )
                                                    : e.end_date}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    —
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card className="h-fit gap-4 py-5">
                    <CardHeader className="px-5">
                        <CardTitle>{t('admin.users.history')}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-5">
                        {history.length > 0 ? (
                            <ol className="flex flex-col gap-3 text-sm">
                                {history.map((log) => (
                                    <li
                                        key={log.id}
                                        className="border-l-2 border-border pl-3"
                                    >
                                        <p className="font-medium text-ink">
                                            {t(`audit.action.${log.action}`)}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {formatDate(log.created_at)} ·{' '}
                                            {log.actor ??
                                                t('admin.common.system')}
                                        </p>
                                        {typeof log.properties?.note ===
                                            'string' && (
                                            <p className="text-muted-foreground">
                                                {log.properties.note}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                {t('admin.users.no_history')}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

UserShow.layout = {
    breadcrumbs: [
        { title: 'admin.users.title', href: admin.users.index.url() },
    ],
};
