import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Badge } from '@/components/ui/badge';
import { cn, formatDate } from '@/lib/utils';

export type AdminRecommendationRequest = {
    id: number;
    status: 'pending' | 'approved' | 'skipped' | 'expired' | 'cancelled';
    recommender: { id: number; name: string; email: string };
    responded_at: string | null;
    expires_at: string;
};

const tone: Record<AdminRecommendationRequest['status'], string> = {
    approved: 'border-success/30 bg-success/10 text-success',
    pending: 'border-primary bg-primary/25 text-ink',
    skipped: 'border-border bg-surface text-body',
    expired: 'border-border bg-surface text-body',
    cancelled: 'border-border bg-surface text-body',
};

/** Who recommended, skipped, let it expire or was cancelled (admins see the raw status). */
export function RecommendationHistory({
    requests,
}: {
    requests: AdminRecommendationRequest[];
}) {
    const { t } = useLaravelReactI18n();

    if (requests.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('admin.alumni.no_requests')}
            </p>
        );
    }

    return (
        <ul className="flex flex-col divide-y divide-border">
            {requests.map((request) => (
                <li
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">
                            {request.recommender.name}
                        </p>
                        <p className="text-xs break-all text-muted-foreground">
                            {request.recommender.email}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                        <Badge
                            variant="outline"
                            className={cn('font-medium', tone[request.status])}
                        >
                            {t(`admin.alumni.request_status.${request.status}`)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                            {request.responded_at
                                ? formatDate(request.responded_at)
                                : request.status === 'pending'
                                  ? t('admin.alumni.expires_on', {
                                        date: formatDate(request.expires_at),
                                    })
                                  : null}
                        </span>
                    </div>
                </li>
            ))}
        </ul>
    );
}
