/** Minimal preview returned by the recommender email check. */
export type RecommenderPreview = {
    photo_url: string | null;
    name: string;
    email: string;
    major: string;
    study_program: string;
    entry_year: number;
};

/** Applicant's view of one request: only a display status. */
export type ApplicantRequest = {
    id: number;
    recommender: { name: string; email: string; avatar_url: string | null };
    display_status: 'approved' | 'pending' | 'unavailable';
    expires_at: string;
};

/** `verification` prop of Profil Saya. */
export type VerificationData = {
    status: 'unverified' | 'pending' | 'verified' | 'rejected' | 'revoked';
    has_pnl_education: boolean;
    can_apply: boolean;
    approved_count: number;
    required: number;
    minimum_emails: number;
    max_active: number;
    can_add: boolean;
    slots_left: number;
    verified_at: string | null;
    contact_email: string | null;
    requests: ApplicantRequest[];
};

/** A request as its recommender sees it (/recommendations). */
export type RecommendationCardData = {
    id: number;
    status: 'pending' | 'approved' | 'skipped' | 'expired' | 'cancelled';
    expires_at: string;
    responded_at: string | null;
    applicant: {
        name: string;
        username: string;
        photo_url: string | null;
        headline: string | null;
        major: string;
        study_program: string;
        level: string;
        entry_year: number;
        graduation_year: number;
        nim: string | null;
    };
};
