import { useLaravelReactI18n } from 'laravel-react-i18n';
import { BookOpen, Pencil } from 'lucide-react';
import { useState } from 'react';
import { EducationEditModal } from '@/components/profile/education-edit-modal';
import { SectionCard } from '@/components/profile/section-card';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import { IconButton } from '@/components/site/icon-button';
import type { EducationData, ProfileData } from '@/types';

export function EducationSection({
    profile,
    editable = false,
}: {
    profile: ProfileData;
    editable?: boolean;
}) {
    const { t } = useLaravelReactI18n();
    const [editing, setEditing] = useState<{
        entry: EducationData | null;
        key: number;
    } | null>(null);
    const entries = profile.educations;

    if (!editable && entries.length === 0) {
        return null;
    }

    const open = (entry: EducationData | null) =>
        setEditing({ entry, key: Date.now() });

    return (
        <SectionCard
            title={t('profile.education.title')}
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
                                <BookOpen
                                    className="size-6"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <p className="font-semibold text-ink">
                                    {entry.institution}
                                </p>
                                {(entry.degree || entry.field_of_study) && (
                                    <p className="text-ink">
                                        {[entry.degree, entry.field_of_study]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                )}
                                {(entry.start_year || entry.end_year) && (
                                    <p className="text-sm text-body">
                                        {entry.start_year ?? '…'} –{' '}
                                        {entry.end_year ??
                                            t('profile.experience.present')}
                                    </p>
                                )}
                            </div>
                            {editable && (
                                <IconButton
                                    icon={Pencil}
                                    label={t('profile.education.edit_entry', {
                                        institution: entry.institution,
                                    })}
                                    onClick={() => open(entry)}
                                    className="-mt-2 -mr-2"
                                />
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={BookOpen}
                    title={t('profile.education.empty')}
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => open(null)}
                        >
                            {t('profile.education.add')}
                        </Button>
                    }
                />
            )}
            {editable && editing && (
                <EducationEditModal
                    key={editing.key}
                    entry={editing.entry}
                    open
                    onOpenChange={(value) => !value && setEditing(null)}
                />
            )}
        </SectionCard>
    );
}
