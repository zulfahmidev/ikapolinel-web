/** Public card shape of a news item (News::toCardArray). */
export type NewsCardData = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    cover_url: string | null;
    published_at: string | null;
    category: { name: string; slug: string } | null;
};

/** Public card shape of a community (Community::toCardArray). */
export type CommunityCardData = {
    id: number;
    name: string;
    slug: string;
    /** Short line under the name; cards fall back to the description. */
    tagline: string | null;
    summary: string;
    profile_photo_url: string | null;
    cover_url: string | null;
    category: { name: string; slug: string } | null;
};

/** Public card shape of an event (Event::toCardArray). */
export type EventCardData = {
    id: number;
    title: string;
    slug: string;
    cover_url: string | null;
    starts_at: string;
    ends_at: string;
    has_ended: boolean;
    location_type: 'offline' | 'online' | 'hybrid';
    location_name: string | null;
};

/** Public card shape of a job vacancy (JobVacancy::toCardArray). */
export type JobCardData = {
    id: number;
    title: string;
    slug: string;
    company_name: string;
    company_logo_url: string | null;
    location: string;
    employment_type: string;
    work_arrangement: string;
    salary_min: number | null;
    salary_max: number | null;
    deadline: string | null;
    is_open: boolean;
    created_at: string | null;
};
