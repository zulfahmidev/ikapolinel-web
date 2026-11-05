import { GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { PnlEducationEditModal } from '@/components/profile/pnl-education-edit-modal';
import { SectionCard } from '@/components/profile/section-card';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import type { Option, ProfileData } from '@/types';
import { studyLevelLabels } from '@/lib/labels';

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
    const [localOpen, setLocalOpen] = useState(false);
    const open = controlledOpen ?? localOpen;
    const setOpen = onOpenChange ?? setLocalOpen;
    const pnl = profile.pnl_education;

    if (!editable && !pnl) {
        return null;
    }

    return (
        <SectionCard
            title="Pendidikan di PNL"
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
                            Politeknik Negeri Lhokseumawe
                        </p>
                        <p className="text-ink">
                            {pnl.study_program} · {studyLevelLabels[pnl.level]}
                        </p>
                        <p className="text-sm text-body">Jurusan {pnl.major}</p>
                        <p className="text-sm text-body">
                            {String(pnl.entry_year)} –{' '}
                            {String(pnl.graduation_year)}
                        </p>
                        {profile.nim && (
                            <p className="text-sm text-body">
                                NIM {profile.nim}
                            </p>
                        )}
                    </div>
                </div>
            ) : (
                <EmptyState
                    icon={GraduationCap}
                    title="Pendidikan di PNL belum diisi."
                    description="Data ini diperlukan untuk mengajukan verifikasi alumni."
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(true)}
                        >
                            Lengkapi data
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
