import { Link } from '@inertiajs/react';
import { Avatar } from '@/components/site/avatar';
import { Card } from '@/components/site/card';
import { Tag } from '@/components/site/tag';
import { presetSize } from '@/lib/image';
import { cn } from '@/lib/utils';
import { show as communityShow } from '@/routes/communities';
import type { CommunityCardData } from '@/types';

/**
 * Community teaser: cover with the profile photo overlapping its edge (like
 * the community page), name, short description, category. The whole card is
 * the link.
 */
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
                'group relative flex min-w-0 flex-col overflow-hidden has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink [&_a]:outline-none',
                className,
            )}
        >
            <div className="aspect-[3/1] overflow-hidden bg-ink">
                {community.cover_url && (
                    <img
                        src={community.cover_url}
                        alt=""
                        {...presetSize('community_cover')}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                )}
            </div>
            <div className="flex flex-1 flex-col gap-2 px-5 pb-5">
                <Avatar
                    src={community.profile_photo_url}
                    name={community.name}
                    size="lg"
                    className="relative -mt-8 self-start ring-4 ring-background"
                />
                <h3 className="mt-1 text-lg leading-snug font-bold text-ink">
                    <Link
                        href={communityShow(community.slug)}
                        className="after:absolute after:inset-0 after:content-['']"
                    >
                        {community.name}
                    </Link>
                </h3>
                <p className="line-clamp-2 text-body">
                    {community.tagline ?? community.summary}
                </p>
                {community.category && (
                    <div className="mt-auto pt-2">
                        <Tag>{community.category.name}</Tag>
                    </div>
                )}
            </div>
        </Card>
    );
}
