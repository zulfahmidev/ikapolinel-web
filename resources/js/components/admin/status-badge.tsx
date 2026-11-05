import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const tone: Record<string, string> = {
    published: 'border-success/30 bg-success/10 text-success',
    verified: 'border-success/30 bg-success/10 text-success',
    active: 'border-success/30 bg-success/10 text-success',
    pending: 'border-primary bg-primary/25 text-ink',
    superadmin: 'border-ink bg-ink text-background',
    admin: 'border-border bg-surface text-ink',
    draft: 'border-border bg-surface text-body',
    closed: 'border-ink/20 bg-ink/5 text-ink',
    unverified: 'border-border bg-surface text-body',
    inactive: 'border-border bg-surface text-body',
    rejected: 'border-destructive/30 bg-destructive/10 text-destructive',
    revoked: 'border-destructive/30 bg-destructive/10 text-destructive',
};

export const statusLabels: Record<string, string> = {
    active: 'Aktif',
    inactive: 'Nonaktif',
    draft: 'Draf',
    published: 'Terbit',
    closed: 'Ditutup',
    pending: 'Menunggu',
    verified: 'Terverifikasi',
    rejected: 'Ditolak',
    revoked: 'Dicabut',
    unverified: 'Belum terverifikasi',
    admin: 'Admin',
    superadmin: 'Superadmin',
};

/**
 * Badge for a status value; the label comes from `statusLabels`.
 */
export function StatusBadge({
    status,
    className,
}: {
    status: string;
    className?: string;
}) {
    return (
        <Badge
            variant="outline"
            className={cn(
                'font-medium',
                tone[status] ?? 'border-border text-body',
                className,
            )}
        >
            {statusLabels[status] ?? status}
        </Badge>
    );
}
