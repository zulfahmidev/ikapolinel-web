import { CircleCheck, Circle } from 'lucide-react';
import { Card } from '@/components/site/card';
import { ProgressBar } from '@/components/site/progress-bar';
import { cn } from '@/lib/utils';
import type { ProfileCompletenessData } from '@/types';

const ITEMS: Record<string, string> = {
    photo: 'Tambah foto profil',
    headline: 'Tulis headline',
    city: 'Isi kota domisili',
    about: 'Tulis ringkasan diri',
    pnl_education: 'Lengkapi pendidikan di PNL',
    work_experience: 'Tambah pengalaman kerja',
    skills: 'Tambah keahlian',
};

/** "Profil 60% lengkap" with the steps still to do. */
export function ProfileCompleteness({
    completeness,
    className,
}: {
    completeness: ProfileCompletenessData;
    className?: string;
}) {
    return (
        <Card className={cn('flex flex-col gap-4 p-5', className)}>
            <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-bold text-ink">Kelengkapan Profil</h2>
                <span className="text-sm font-semibold text-ink tabular-nums">
                    {completeness.percent}%
                </span>
            </div>
            <ProgressBar
                value={completeness.percent}
                label={`Profil ${String(completeness.percent)}% lengkap`}
            />
            {completeness.missing.length > 0 ? (
                <ul className="flex flex-col gap-2 text-sm">
                    {Object.entries(ITEMS).map(([item, label]) => {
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
                                <span>{label}</span>
                                <span className="sr-only">
                                    {done ? '(sudah)' : '(belum)'}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="text-sm text-body">Profil Anda sudah lengkap.</p>
            )}
        </Card>
    );
}
