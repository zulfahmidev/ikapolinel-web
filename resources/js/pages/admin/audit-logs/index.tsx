import { Head } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { DataTable } from '@/components/admin/data-table';
import { visitTableQuery } from '@/components/admin/data-table-query';
import { PageHeader } from '@/components/admin/page-header';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import type { Option, Paginated } from '@/types';

type AuditLogRow = {
    id: number;
    created_at: string | null;
    actor: { id: number; name: string; email: string } | null;
    action: string;
    subject_type: string | null;
    subject_id: number | null;
    subject_label: string | null;
    properties: Record<string, unknown> | null;
    ip_address: string | null;
};

type Filters = {
    from: string | null;
    to: string | null;
    actor_id: number | null;
    action: string | null;
    subject_type: string | null;
};

type Props = {
    logs: Paginated<AuditLogRow>;
    filters: Filters;
    options: {
        actors: Option[];
        areas: string[];
        actions: string[];
        subject_types: string[];
    };
};

const ALL = 'all';

const formatDateTime = (value: string | null) =>
    value
        ? new Date(value).toLocaleString('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'short',
          })
        : '—';

/** Translate `key`, falling back when the key has no translation. */
function useTr() {
    const { t } = useLaravelReactI18n();

    return (
        key: string,
        fallback: string,
        replace?: Record<string, string>,
    ) => {
        const value = t(key, replace);

        return value === key ? fallback : value;
    };
}

/**
 * Human-readable summary built at display time from `action` + `properties`
 * (nothing is stored as a sentence in the database).
 */
function useSummary() {
    const tr = useTr();
    const short = (value: unknown) =>
        typeof value === 'string' || typeof value === 'number'
            ? String(value)
            : JSON.stringify(value);

    return (log: AuditLogRow): string[] => {
        const props = log.properties ?? {};
        const lines: string[] = [];

        if (Array.isArray(props.fields) && props.fields.length > 0) {
            const fields = (props.fields as string[])
                .map((field) => tr(`audit.field.${field}`, field))
                .join(', ');
            lines.push(tr('audit.summary.fields', fields, { fields }));
        }

        if (typeof props.key === 'string') {
            const replace = {
                key: tr(`audit.setting.${props.key}`, props.key),
                from: short(props.from),
                to: short(props.to),
            };
            lines.push(
                tr(
                    'audit.summary.setting',
                    `${replace.key}: ${replace.from} → ${replace.to}`,
                    replace,
                ),
            );
        }

        if (typeof props.note === 'string' && props.note !== '') {
            lines.push(
                tr('audit.summary.note', props.note, { note: props.note }),
            );
        }

        return lines;
    };
}

export default function AuditLogsIndex({ logs, filters, options }: Props) {
    const { t } = useLaravelReactI18n();
    const tr = useTr();
    const summary = useSummary();
    const [selected, setSelected] = useState<AuditLogRow | null>(null);

    const actionLabel = (action: string) =>
        tr(`audit.action.${action}`, action);
    const subjectText = (log: AuditLogRow) => {
        if (!log.subject_type) {
            return '—';
        }

        const type = tr(`audit.subject.${log.subject_type}`, log.subject_type);
        const label =
            log.subject_label ??
            (log.subject_id
                ? `#${log.subject_id} (${t('admin.audit.subject_deleted')})`
                : '');

        return label ? `${type}: ${label}` : type;
    };

    const columns: ColumnDef<AuditLogRow>[] = [
        {
            accessorKey: 'created_at',
            header: t('admin.audit.time'),
            meta: { className: 'whitespace-nowrap' },
            cell: ({ row }) => (
                <span className="text-sm">
                    {formatDateTime(row.original.created_at)}
                </span>
            ),
        },
        {
            id: 'actor',
            header: t('admin.audit.actor'),
            meta: { className: 'hidden md:table-cell' },
            cell: ({ row }) =>
                row.original.actor?.name ?? t('admin.common.system'),
        },
        {
            accessorKey: 'action',
            header: t('admin.audit.action'),
            cell: ({ row }) => (
                <Badge
                    variant="outline"
                    className="bg-surface font-medium text-ink"
                >
                    {actionLabel(row.original.action)}
                </Badge>
            ),
        },
        {
            id: 'subject',
            header: t('admin.audit.subject'),
            meta: { className: 'hidden lg:table-cell' },
            cell: ({ row }) => subjectText(row.original),
        },
        {
            id: 'summary',
            header: t('admin.audit.summary'),
            meta: { className: 'hidden xl:table-cell max-w-xs' },
            cell: ({ row }) => (
                <span className="line-clamp-2 text-sm text-muted-foreground">
                    {summary(row.original).join(' · ') || '—'}
                </span>
            ),
        },
    ];

    const selectFilter = (
        key: keyof Filters,
        value: string | number | null,
        label: string,
        allLabel: string,
        items: Option<string>[],
    ) => (
        <Select
            value={value === null ? ALL : String(value)}
            onValueChange={(next) =>
                visitTableQuery(filters, { [key]: next === ALL ? null : next })
            }
        >
            <SelectTrigger
                className="h-11 w-full md:h-9 md:w-48"
                aria-label={label}
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{allLabel}</SelectItem>
                {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                        {item.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );

    return (
        <>
            <Head title={t('admin.audit.title')} />
            <PageHeader
                title={t('admin.audit.title')}
                description={t('admin.audit.description', { days: '365' })}
            />

            <DataTable
                columns={columns}
                data={logs}
                filters={filters}
                onRowClick={setSelected}
                toolbar={
                    <>
                        <div className="grid grid-cols-2 gap-2 md:flex">
                            <Input
                                type="date"
                                aria-label={t('admin.audit.from')}
                                title={t('admin.audit.from')}
                                className="h-11 md:h-9 md:w-40"
                                value={filters.from ?? ''}
                                max={filters.to ?? undefined}
                                onChange={(event) =>
                                    visitTableQuery(filters, {
                                        from: event.target.value,
                                    })
                                }
                            />
                            <Input
                                type="date"
                                aria-label={t('admin.audit.to')}
                                title={t('admin.audit.to')}
                                className="h-11 md:h-9 md:w-40"
                                value={filters.to ?? ''}
                                min={filters.from ?? undefined}
                                onChange={(event) =>
                                    visitTableQuery(filters, {
                                        to: event.target.value,
                                    })
                                }
                            />
                        </div>
                        {selectFilter(
                            'actor_id',
                            filters.actor_id,
                            t('admin.audit.actor'),
                            t('admin.audit.all_actors'),
                            options.actors.map((actor) => ({
                                value: String(actor.value),
                                label: actor.label,
                            })),
                        )}
                        {selectFilter(
                            'action',
                            filters.action,
                            t('admin.audit.action'),
                            t('admin.audit.all_areas'),
                            options.areas.map((area) => ({
                                value: area,
                                label: tr(`audit.area.${area}`, area),
                            })),
                        )}
                        {selectFilter(
                            'subject_type',
                            filters.subject_type,
                            t('admin.audit.subject'),
                            t('admin.audit.all_subjects'),
                            options.subject_types.map((type) => ({
                                value: type,
                                label: tr(`audit.subject.${type}`, type),
                            })),
                        )}
                    </>
                }
            />

            <Sheet
                open={selected !== null}
                onOpenChange={(open) => !open && setSelected(null)}
            >
                <SheetContent className="w-full overflow-y-auto sm:max-w-md">
                    {selected && (
                        <>
                            <SheetHeader>
                                <SheetTitle>
                                    {actionLabel(selected.action)}
                                </SheetTitle>
                                <SheetDescription>
                                    {t('admin.audit.detail_title')}
                                </SheetDescription>
                            </SheetHeader>
                            <dl className="grid gap-4 px-4 pb-6 text-sm">
                                <DetailRow label={t('admin.audit.time')}>
                                    {formatDateTime(selected.created_at)}
                                </DetailRow>
                                <DetailRow label={t('admin.audit.actor')}>
                                    {selected.actor ? (
                                        <>
                                            {selected.actor.name}
                                            <span className="block text-muted-foreground">
                                                {selected.actor.email}
                                            </span>
                                        </>
                                    ) : (
                                        t('admin.common.system')
                                    )}
                                </DetailRow>
                                <DetailRow label={t('admin.audit.action')}>
                                    <code className="rounded bg-surface px-1.5 py-0.5 text-xs">
                                        {selected.action}
                                    </code>
                                </DetailRow>
                                <DetailRow label={t('admin.audit.subject')}>
                                    {subjectText(selected)}
                                </DetailRow>
                                <DetailRow label={t('admin.audit.properties')}>
                                    {summary(selected).length > 0 ? (
                                        <ul className="list-disc space-y-1 pl-4">
                                            {summary(selected).map((line) => (
                                                <li key={line}>{line}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        '—'
                                    )}
                                </DetailRow>
                                <DetailRow label={t('admin.audit.ip_address')}>
                                    {selected.ip_address ?? '—'}
                                </DetailRow>
                            </dl>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </>
    );
}

function DetailRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-1">
            <dt className="font-medium text-muted-foreground">{label}</dt>
            <dd className="break-words text-ink">{children}</dd>
        </div>
    );
}

AuditLogsIndex.layout = {
    breadcrumbs: [{ title: 'admin.audit.title' }],
};
