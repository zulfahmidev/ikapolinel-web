import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '@/components/profile/section-card';
import { SkillsEditModal } from '@/components/profile/skills-edit-modal';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import { Tag } from '@/components/site/tag';
import type { ProfileData } from '@/types';

export function SkillsSection({
    profile,
    editable = false,
}: {
    profile: ProfileData;
    editable?: boolean;
}) {
    const [open, setOpen] = useState(false);

    if (!editable && profile.skills.length === 0) {
        return null;
    }

    return (
        <SectionCard
            title="Keahlian"
            onEdit={editable ? () => setOpen(true) : undefined}
        >
            {profile.skills.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                        <li key={skill}>
                            <Tag>{skill}</Tag>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    icon={Sparkles}
                    title="Belum ada keahlian."
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(true)}
                        >
                            Tambah keahlian
                        </Button>
                    }
                />
            )}
            {editable && (
                <SkillsEditModal
                    skills={profile.skills}
                    open={open}
                    onOpenChange={setOpen}
                />
            )}
        </SectionCard>
    );
}
