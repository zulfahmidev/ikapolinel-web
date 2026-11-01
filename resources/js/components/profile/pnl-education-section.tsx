import { useLaravelReactI18n } from 'laravel-react-i18n';
import { GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { PnlEducationEditModal } from '@/components/profile/pnl-education-edit-modal';
import { SectionCard } from '@/components/profile/section-card';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import type { Option, ProfileData } from '@/types';

export function PnlEducationSection({
    profile,
    majors = [],
    editable = false,
    locked = false,
    open: controlledOpen,
    onOpenChange,
}: {
    profile: ProfileData;
    majors?: Option[];
    editable?: boolean;
    /** Pending application: the data is being confirmed, so no edits. */
    locked?: boolean;
    /** Lets the verification card open the modal. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}) {
    const { t } = useLaravelReactI18n();
    const [localOpen, setLocalOpen] = useState(false);
    const open = controlledOpen ?? localOpen;
    const setOpen = onOpenChange ?? setLocalOpen;
    const pnl = profile.pnl_education;

    if (!editable && !pnl) {
        return null;
    }

    return (
        <SectionCard
            title={t('profile.pnl.title')}
            onEdit={editable && !locked ? () => setOpen(true) : undefined}
        >
            {pnl ? (
                <div className="flex gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-surface text-ink">
                        <GraduationCap
                            className="size-6"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="font-semibold text-ink">
                            {t('profile.pnl.institution')}
                        </p>
                        <p className="text-ink">
                            {pnl.study_program} ·{' '}
                            {t(`enums.study_level.${pnl.level}`)}
                        </p>
                        <p className="text-sm text-body">
                            {t('profile.pnl.major_line', { major: pnl.major })}
                        </p>
                        <p className="text-sm text-body">
                            {t('profile.pnl.years', {
                                entry: String(pnl.entry_year),
                                graduation: String(pnl.graduation_year),
                            })}
                        </p>
                        {profile.nim && (
                            <p className="text-sm text-body">
                                {t('profile.pnl.nim_line', {
                                    nim: profile.nim,
                                })}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <EmptyState
                    icon={GraduationCap}
                    title={t('profile.pnl.empty')}
                    description={t('profile.pnl.empty_hint')}
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(true)}
                        >
                            {t('profile.pnl.add')}
                        </Button>
                    }
                />
            )}
            {editable && !locked && (
                <PnlEducationEditModal
                    education={pnl}
                    nim={profile.nim}
                    majors={majors}
                    open={open}
                    onOpenChange={setOpen}
                />
            )}
        </SectionCard>
    );
}
