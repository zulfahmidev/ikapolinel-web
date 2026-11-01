import { useLaravelReactI18n } from 'laravel-react-i18n';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type MonthlyPoint = { month: string; value: number };

const monthLabel = (month: string, style: 'short' | 'long') => {
    const [year, m] = month.split('-').map(Number);

    return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString('id-ID', {
        month: style,
        ...(style === 'long' ? { year: 'numeric' } : {}),
        timeZone: 'UTC',
    });
};

/** Clean top of the scale: 5, 10, 20, 50, 100, … at or above the max. */
const niceMax = (max: number) => {
    if (max <= 5) {
        return 5;
    }

    const magnitude = 10 ** Math.floor(Math.log10(max));

    return [1, 2, 5, 10].map((f) => f * magnitude).find((v) => v >= max) ?? max;
};

/**
 * One series of monthly counts as columns (single ink series, so no legend).
 * Columns ≤ 24px with a 4px rounded top, hairline baseline, the latest value
 * labelled, a tooltip on hover/tap, and a table for screen readers and
 * keyboard users (the drawing itself is aria-hidden).
 */
export function MonthlyBarChart({
    title,
    unit,
    data,
}: {
    title: string;
    /** Word after the number in tooltips, e.g. "pendaftaran". */
    unit: string;
    data: MonthlyPoint[];
}) {
    const { t } = useLaravelReactI18n();
    const [active, setActive] = useState<number | null>(null);
    const top = niceMax(Math.max(0, ...data.map((d) => d.value)));
    const total = data.reduce((sum, d) => sum + d.value, 0);
    const last = data.length - 1;

    return (
        <Card className="gap-4 py-5">
            <CardHeader className="px-5">
                <CardTitle>{title}</CardTitle>
                <p className="text-sm text-muted-foreground">
                    {t('admin.dashboard.chart_total', {
                        count: total.toLocaleString('id-ID'),
                    })}
                </p>
            </CardHeader>
            <CardContent className="px-5">
                <div className="relative" aria-hidden="true">
                    <span className="absolute top-0 left-0 text-xs text-muted-foreground tabular-nums">
                        {top.toLocaleString('id-ID')}
                    </span>
                    <div
                        className="flex h-40 items-end gap-0.5 border-b border-border pt-5"
                        onMouseLeave={() => setActive(null)}
                    >
                        {data.map((point, index) => (
                            <div
                                key={point.month}
                                className="relative flex h-full flex-1 flex-col items-center justify-end"
                                onMouseEnter={() => setActive(index)}
                                onClick={() => setActive(index)}
                            >
                                {(index === last || active === index) && (
                                    <span className="mb-1 text-xs font-semibold text-ink tabular-nums">
                                        {point.value.toLocaleString('id-ID')}
                                    </span>
                                )}
                                <span
                                    className={cn(
                                        'w-full max-w-6 rounded-t-[4px] transition-colors duration-150',
                                        active === index ? 'bg-body' : 'bg-ink',
                                    )}
                                    style={{
                                        height: `${(point.value / top) * 100}%`,
                                        minHeight: point.value > 0 ? 2 : 0,
                                    }}
                                />
                                {active === index && (
                                    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded-md border border-border bg-background px-2 py-1 text-xs whitespace-nowrap text-ink shadow-md">
                                        {monthLabel(point.month, 'long')}:{' '}
                                        {point.value.toLocaleString('id-ID')}{' '}
                                        {unit}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="mt-1 flex gap-0.5">
                        {data.map((point) => (
                            <span
                                key={point.month}
                                className="flex-1 text-center text-xs text-muted-foreground"
                            >
                                {monthLabel(point.month, 'short')}
                            </span>
                        ))}
                    </div>
                </div>
                <table className="sr-only">
                    <caption>{title}</caption>
                    <thead>
                        <tr>
                            <th scope="col">
                                {t('admin.dashboard.chart_month')}
                            </th>
                            <th scope="col">{unit}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((point) => (
                            <tr key={point.month}>
                                <th scope="row">
                                    {monthLabel(point.month, 'long')}
                                </th>
                                <td>{point.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </CardContent>
        </Card>
    );
}
