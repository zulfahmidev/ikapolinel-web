import { Briefcase, Pencil } from 'lucide-react';
import { useState } from 'react';
import { ExperienceEditModal } from '@/components/profile/experience-edit-modal';
import { formatMonthYear } from '@/components/profile/format';
import { SectionCard } from '@/components/profile/section-card';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import { IconButton } from '@/components/site/icon-button';
import type { ProfileData, WorkExperienceData } from '@/types';
import { employmentTypeLabels } from '@/lib/labels';

export function ExperienceSection({
    profile,
    employmentTypes = [],
    editable = false,
}: {
    profile: ProfileData;
    employmentTypes?: string[];
    editable?: boolean;
}) {
    // `key` remounts the modal so "add" always starts from an empty form.
    const [editing, setEditing] = useState<{
        entry: WorkExperienceData | null;
        key: number;
    } | null>(null);
    const entries = profile.work_experiences;

    if (!editable && entries.length === 0) {
        return null;
    }

    const open = (entry: WorkExperienceData | null) =>
        setEditing({ entry, key: Date.now() });

    return (
        <SectionCard
            title="Pengalaman Kerja"
            onAdd={editable ? () => open(null) : undefined}
        >
            {entries.length > 0 ? (
                <ul className="flex flex-col divide-y divide-border">
                    {entries.map((entry) => (
                        <li
                            key={entry.id}
                            className="flex gap-4 py-4 first:pt-0 last:pb-0"
                        >
                            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface text-ink">
                                <Briefcase
                                    className="size-6"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <p className="font-semibold text-ink">
                                    {entry.title}
                                </p>
                                <p className="text-ink">
                                    {entry.company}
                                    {entry.employment_type &&
                                        ` · ${employmentTypeLabels[entry.employment_type]}`}
                                </p>
                                <p className="text-sm text-body">
                                    {formatMonthYear(entry.start_date)} –{' '}
                                    {entry.is_current || !entry.end_date
                                        ? 'Sekarang'
                                        : formatMonthYear(entry.end_date)}
                                    {entry.location && ` · ${entry.location}`}
                                </p>
                                {entry.description && (
                                    <p className="mt-2 text-sm whitespace-pre-line text-body">
                                        {entry.description}
                                    </p>
                                )}
                            </div>
                            {editable && (
                                <IconButton
                                    icon={Pencil}
                                    label={`Edit ${entry.title}`}
                                    onClick={() => open(entry)}
                                    className="-mt-2 -mr-2"
                                />
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={Briefcase}
                    title="Belum ada pengalaman kerja."
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => open(null)}
                        >
                            Tambahkan
                        </Button>
                    }
                />
            )}
            {editable && editing && (
                <ExperienceEditModal
                    key={editing.key}
                    entry={editing.entry}
                    employmentTypes={employmentTypes}
                    open
                    onOpenChange={(value) => !value && setEditing(null)}
                />
            )}
        </SectionCard>
    );
}
