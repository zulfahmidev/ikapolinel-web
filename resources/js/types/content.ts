/** Public card shape of a news item (News::toCardArray). */
export type NewsCardData = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    cover_url: string | null;
    published_at: string | null;
    category: { name: string; slug: string } | null;
    communities: { name: string; slug: string }[];
};

/** Public card shape of a community (Community::toCardArray). */
export type CommunityCardData = {
    id: number;
    name: string;
    slug: string;
    summary: string;
    profile_photo_url: string | null;
};
