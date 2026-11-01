import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export function StatCard({
    label,
    value,
    icon: Icon,
    description,
}: {
    label: string;
    value: ReactNode;
    icon?: LucideIcon;
    description?: string;
}) {
    return (
        <Card className="py-0">
            <CardContent className="flex items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="mt-1 text-3xl font-bold text-ink tabular-nums">
                        {typeof value === 'number'
                            ? value.toLocaleString('id-ID')
                            : value}
                    </p>
                    {description && (
                        <p className="mt-1 text-xs text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
                {Icon && (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-ink">
                        <Icon className="size-5" />
                    </span>
                )}
            </CardContent>
        </Card>
    );
}
