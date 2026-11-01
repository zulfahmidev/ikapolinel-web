import { Link } from '@inertiajs/react';
import { Avatar } from '@/components/site/avatar';
import { Card } from '@/components/site/card';
import { cn } from '@/lib/utils';
import { show as communityShow } from '@/routes/communities';
import type { CommunityCardData } from '@/types';

/** Community teaser: profile photo, name, short description. The whole card is the link. */
export function CommunityCard({
    community,
    className,
}: {
    community: CommunityCardData;
    className?: string;
}) {
    return (
        <Card
            interactive
            className={cn(
                'group relative flex min-w-0 gap-4 p-5 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                className,
            )}
        >
            <Avatar
                src={community.profile_photo_url}
                name={community.name}
                size="lg"
            />
            <div className="flex min-w-0 flex-col gap-1.5">
                <h3 className="text-lg leading-snug font-bold text-ink">
                    <Link
                        href={communityShow(community.slug)}
                        className="after:absolute after:inset-0 after:content-['']"
                    >
                        {community.name}
                    </Link>
                </h3>
                <p className="line-clamp-3 text-body">{community.summary}</p>
            </div>
        </Card>
    );
}
