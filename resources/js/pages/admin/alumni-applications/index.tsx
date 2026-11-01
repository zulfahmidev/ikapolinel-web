import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AlumniActions } from '@/components/admin/alumni-actions';
import { DataTable } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { RecommendationHistory } from '@/components/admin/recommendation-history';
import type { AdminRecommendationRequest } from '@/components/admin/recommendation-history';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useInitials } from '@/hooks/use-initials';
import { formatDate } from '@/lib/utils';
import admin from '@/routes/admin';
import type { Paginated } from '@/types';

type Application = {
    id: number;
    user: {
        id: number;
        name: string;
        email: string;
        username: string;
        photo_url: string | null;
    };
    major: string;
    study_program: string;
    level: string;
    entry_year: number;
    graduation_year: number;
    nim: string | null;
    nim_duplicates: number;
    submitted_at: string | null;
    approved_count: number;
    required: number;
    requests: AdminRecommendationRequest[];
    history: {
        id: number;
        action: string;
        actor: string | null;
        created_at: string | null;
    }[];
};

type Props = {
    applications: Paginated<Application>;
    filters: { search: string };
};

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="grid gap-0.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm text-ink">{children}</dd>
        </div>
    );
}

/** Pending alumni applications; click a row for the recommendation history. */
export default function AlumniApplicationsIndex({
    applications,
    filters,
}: Props) {
    const { t } = useLaravelReactI18n();
    const getInitials = useInitials();
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const selected =
        applications.data.find((app) => app.id === selectedId) ?? null;

    const nimFlag = (app: Application) =>
        app.nim_duplicates > 0 && (
            <Badge
                variant="outline"
                className="gap-1 border-destructive/30 bg-destructive/10 text-destructive"
            >
                <TriangleAlert className="size-3" />
                {t('admin.alumni.nim_duplicate', {
                    count: String(app.nim_duplicates),
                })}
            </Badge>
        );

    const columns: ColumnDef<Application>[] = [
        {
            id: 'applicant',
            header: t('admin.alumni.applicant'),
            meta: { className: 'whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <Avatar className="size-9 shrink-0">
                        {row.original.user.photo_url && (
                            <AvatarImage
                                src={row.original.user.photo_url}
                                alt=""
                            />
                        )}
                        <AvatarFallback className="bg-primary text-xs font-bold text-ink">
                            {getInitials(row.original.user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                        <span className="font-medium text-ink">
                            {row.original.user.name}
                        </span>
                        <span className="text-xs break-all text-muted-foreground">
                            {row.original.user.email}
                        </span>
                        <span className="mt-1 md:hidden">
                            {nimFlag(row.original)}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            id: 'program',
            header: t('admin.users.study_program'),
            meta: { className: 'hidden lg:table-cell whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex flex-col gap-1">
                    <span>
                        {row.original.study_program} · {row.original.entry_year}
                        –{row.original.graduation_year}
                    </span>
                    {nimFlag(row.original)}
                </div>
            ),
        },
        {
            id: 'progress',
            header: t('admin.alumni.progress'),
            meta: { className: 'whitespace-nowrap' },
            cell: ({ row }) =>
                `${row.original.approved_count}/${row.original.required}`,
        },
        {
            accessorKey: 'submitted_at',
            header: t('admin.users.submitted_at'),
            meta: { className: 'hidden md:table-cell whitespace-nowrap' },
            cell: ({ row }) => formatDate(row.original.submitted_at),
        },
    ];

    return (
        <>
            <Head title={t('admin.alumni.title')} />
            <PageHeader
                title={t('admin.alumni.title')}
                description={t('admin.alumni.description')}
            />
            <DataTable
                columns={columns}
                data={applications}
                filters={filters}
                searchPlaceholder={t('admin.users.search')}
                onRowClick={(row) => setSelectedId(row.id)}
            />

            <Sheet
                open={selected !== null}
                onOpenChange={(open) => !open && setSelectedId(null)}
            >
                <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                    {selected && (
                        <>
                            <SheetHeader>
                                <SheetTitle>{selected.user.name}</SheetTitle>
                                <SheetDescription className="break-all">
                                    {selected.user.email}
                                </SheetDescription>
                            </SheetHeader>
                            <div className="flex flex-col gap-6 px-4 pb-6">
                                <AlumniActions
                                    userId={selected.user.id}
                                    userName={selected.user.name}
                                    actions={{
                                        can_verify: true,
                                        can_reject: true,
                                        can_revoke: false,
                                    }}
                                    onDone={() => setSelectedId(null)}
                                />
                                <dl className="grid gap-3 sm:grid-cols-2">
                                    <Detail
                                        label={t('profile.fields.major_id')}
                                    >
                                        {selected.major}
                                    </Detail>
                                    <Detail
                                        label={t(
                                            'profile.fields.study_program_id',
                                        )}
                                    >
                                        {selected.study_program} (
                                        {t(
                                            `enums.study_level.${selected.level}`,
                                        )}
                                        )
                                    </Detail>
                                    <Detail
                                        label={t('profile.fields.entry_year')}
                                    >
                                        {selected.entry_year}
                                    </Detail>
                                    <Detail
                                        label={t(
                                            'profile.fields.graduation_year',
                                        )}
                                    >
                                        {selected.graduation_year}
                                    </Detail>
                                    <Detail label={t('profile.fields.nim')}>
                                        <span className="flex flex-wrap items-center gap-2">
                                            {selected.nim ?? '—'}{' '}
                                            {nimFlag(selected)}
                                        </span>
                                    </Detail>
                                    <Detail label={t('admin.alumni.progress')}>
                                        {t('admin.alumni.progress_text', {
                                            count: String(
                                                selected.approved_count,
                                            ),
                                            required: String(selected.required),
                                        })}
                                    </Detail>
                                </dl>
                                <section className="flex flex-col gap-2">
                                    <h3 className="font-semibold text-ink">
                                        {t('admin.alumni.recommenders')}
                                    </h3>
                                    <RecommendationHistory
                                        requests={selected.requests}
                                    />
                                </section>
                                {selected.history.length > 0 && (
                                    <section className="flex flex-col gap-2">
                                        <h3 className="font-semibold text-ink">
                                            {t('admin.users.history')}
                                        </h3>
                                        <ol className="flex flex-col gap-2 text-sm">
                                            {selected.history.map((log) => (
                                                <li
                                                    key={log.id}
                                                    className="border-l-2 border-border pl-3"
                                                >
                                                    <p className="font-medium text-ink">
                                                        {t(
                                                            `audit.action.${log.action}`,
                                                        )}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                        {formatDate(
                                                            log.created_at,
                                                        )}{' '}
                                                        ·{' '}
                                                        {log.actor ??
                                                            t(
                                                                'admin.common.system',
                                                            )}
                                                    </p>
                                                </li>
                                            ))}
                                        </ol>
                                    </section>
                                )}
                                <Link
                                    href={admin.users.show.url(
                                        selected.user.id,
                                    )}
                                    className="text-sm font-medium text-ink underline underline-offset-4"
                                >
                                    {t('admin.alumni.open_user')}
                                </Link>
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </>
    );
}

AlumniApplicationsIndex.layout = {
    breadcrumbs: [{ title: 'admin.alumni.title' }],
};
