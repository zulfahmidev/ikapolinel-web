import { useLaravelReactI18n } from 'laravel-react-i18n';
import { CircleCheck, Circle } from 'lucide-react';
import { Card } from '@/components/site/card';
import { ProgressBar } from '@/components/site/progress-bar';
import { cn } from '@/lib/utils';
import type { ProfileCompletenessData } from '@/types';

const ITEMS = [
    'photo',
    'headline',
    'city',
    'about',
    'pnl_education',
    'work_experience',
    'skills',
];

/** "Profil 60% lengkap" with the steps still to do. */
export function ProfileCompleteness({
    completeness,
    className,
}: {
    completeness: ProfileCompletenessData;
    className?: string;
}) {
    const { t } = useLaravelReactI18n();

    return (
        <Card className={cn('flex flex-col gap-4 p-5', className)}>
            <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-bold text-ink">
                    {t('profile.completeness.title')}
                </h2>
                <span className="text-sm font-semibold text-ink tabular-nums">
                    {completeness.percent}%
                </span>
            </div>
            <ProgressBar
                value={completeness.percent}
                label={t('profile.completeness.label', {
                    percent: String(completeness.percent),
                })}
            />
            {completeness.missing.length > 0 ? (
                <ul className="flex flex-col gap-2 text-sm">
                    {ITEMS.map((item) => {
                        const done = !completeness.missing.includes(item);
                        const Icon = done ? CircleCheck : Circle;

                        return (
                            <li
                                key={item}
                                className={cn(
                                    'flex items-center gap-2',
                                    done
                                        ? 'text-body line-through'
                                        : 'text-ink',
                                )}
                            >
                                <Icon
                                    className={cn(
                                        'size-4 shrink-0',
                                        done && 'text-success',
                                    )}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                <span>
                                    {t(`profile.completeness.items.${item}`)}
                                </span>
                                <span className="sr-only">
                                    {done
                                        ? t('profile.completeness.done')
                                        : t('profile.completeness.todo')}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="text-sm text-body">
                    {t('profile.completeness.complete')}
                </p>
            )}
        </Card>
    );
}
