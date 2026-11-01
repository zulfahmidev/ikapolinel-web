import { useState } from 'react';
import { RecommenderPreviewCard } from '@/components/alumni/recommender-preview-card';
import { Avatar } from '@/components/site/avatar';
import { Popover } from '@/components/site/popover';
import type { RecommenderPreview } from '@/types';

/** Chip body for a valid email: avatar + name; hover or tap shows the preview card. */
export function RecommenderEmailChip({
    preview,
}: {
    preview: RecommenderPreview;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Popover
            open={open}
            onOpenChange={setOpen}
            trigger={
                <button
                    type="button"
                    className="flex min-w-0 items-center gap-1.5"
                    onMouseEnter={() => setOpen(true)}
                    onMouseLeave={() => setOpen(false)}
                >
                    <Avatar
                        src={preview.photo_url}
                        name={preview.name}
                        size="xs"
                        className="size-6 text-[10px]"
                    />
                    <span className="truncate font-medium">{preview.name}</span>
                </button>
            }
        >
            <RecommenderPreviewCard preview={preview} />
        </Popover>
    );
}
