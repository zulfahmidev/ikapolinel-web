import { FileText } from 'lucide-react';
import { useState } from 'react';
import { AboutEditModal } from '@/components/profile/about-edit-modal';
import { SectionCard } from '@/components/profile/section-card';
import { Button } from '@/components/site/button';
import { EmptyState } from '@/components/site/empty-state';
import type { ProfileData } from '@/types';

export function AboutSection({
    profile,
    editable = false,
}: {
    profile: ProfileData;
    editable?: boolean;
}) {
    const [open, setOpen] = useState(false);

    if (!editable && !profile.about) {
        return null;
    }

    return (
        <SectionCard
            title="Tentang"
            onEdit={editable ? () => setOpen(true) : undefined}
        >
            {profile.about ? (
                <p className="whitespace-pre-line text-body">{profile.about}</p>
            ) : (
                <EmptyState
                    icon={FileText}
                    title="Ceritakan sedikit tentang diri Anda."
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(true)}
                        >
                            Tambah ringkasan
                        </Button>
                    }
                />
            )}
            {editable && (
                <AboutEditModal
                    about={profile.about}
                    open={open}
                    onOpenChange={setOpen}
                />
            )}
        </SectionCard>
    );
}
