import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Eye } from 'lucide-react';
import { DataTable } from '@/components/admin/data-table';
import { visitTableQuery } from '@/components/admin/data-table-query';
import { DataTableRowActions } from '@/components/admin/data-table-row-actions';
import { PageHeader } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/admin/status-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { formatDate } from '@/lib/utils';
import admin from '@/routes/admin';
import type { Paginated } from '@/types';

type UserRow = {
    id: number;
    name: string;
    email: string;
    username: string;
    photo_url: string | null;
    alumni_status: string;
    study_program: string | null;
    entry_year: number | null;
    roles: string[];
    created_at: string | null;
};

type Props = {
    users: Paginated<UserRow>;
    filters: { search: string; status: string | null };
    statuses: string[];
};

const ALL = 'all';

export default function UsersIndex({ users, filters, statuses }: Props) {
    const { t } = useLaravelReactI18n();
    const getInitials = useInitials();

    const columns: ColumnDef<UserRow>[] = [
        {
            accessorKey: 'name',
            header: t('admin.users.name'),
            meta: { className: 'whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <Avatar className="size-9 shrink-0">
                        {row.original.photo_url && (
                            <AvatarImage src={row.original.photo_url} alt="" />
                        )}
                        <AvatarFallback className="bg-primary text-xs font-bold text-ink">
                            {getInitials(row.original.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                        <Link
                            href={admin.users.show.url(row.original.id)}
                            className="font-medium text-ink hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <span className="text-xs break-all text-muted-foreground">
                            {row.original.email}
                        </span>
                        {/* Phones: the status column is hidden, so show it here. */}
                        <div className="mt-1 sm:hidden">
                            <StatusBadge status={row.original.alumni_status} />
                        </div>
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'study_program',
            header: t('admin.users.study_program'),
            meta: { className: 'hidden lg:table-cell whitespace-normal' },
            cell: ({ row }) =>
                row.original.study_program
                    ? `${row.original.study_program} '${String(row.original.entry_year).slice(-2)}`
                    : '—',
        },
        {
            accessorKey: 'alumni_status',
            header: t('admin.users.alumni_status'),
            meta: { className: 'hidden sm:table-cell whitespace-normal' },
            cell: ({ row }) => (
                <div className="flex flex-wrap gap-1">
                    <StatusBadge status={row.original.alumni_status} />
                    {row.original.roles.map((role) => (
                        <StatusBadge key={role} status={role} />
                    ))}
                </div>
            ),
        },
        {
            accessorKey: 'created_at',
            header: t('admin.users.registered_at'),
            meta: { className: 'hidden md:table-cell whitespace-nowrap' },
            cell: ({ row }) => formatDate(row.original.created_at),
        },
        {
            id: 'actions',
            header: () => (
                <span className="sr-only">{t('admin.common.actions')}</span>
            ),
            meta: { className: 'w-12 text-right' },
            cell: ({ row }) => (
                <DataTableRowActions
                    actions={[
                        {
                            label: t('admin.users.view'),
                            icon: Eye,
                            onSelect: () =>
                                router.visit(
                                    admin.users.show.url(row.original.id),
                                ),
                        },
                    ]}
                />
            ),
        },
    ];

    return (
        <>
            <Head title={t('admin.users.title')} />
            <PageHeader
                title={t('admin.users.title')}
                description={t('admin.users.description')}
            />
            <DataTable
                columns={columns}
                data={users}
                filters={filters}
                searchPlaceholder={t('admin.users.search')}
                toolbar={
                    <Select
                        value={filters.status ?? ALL}
                        onValueChange={(value) =>
                            visitTableQuery(filters, {
                                status: value === ALL ? null : value,
                            })
                        }
                    >
                        <SelectTrigger
                            className="h-11 w-full md:h-9 md:w-52"
                            aria-label={t('admin.users.alumni_status')}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={ALL}>
                                {t('admin.users.all_statuses')}
                            </SelectItem>
                            {statuses.map((status) => (
                                <SelectItem key={status} value={status}>
                                    {t(`admin.status.${status}`)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                }
            />
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [{ title: 'admin.users.title' }],
};
