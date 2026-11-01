/** One work experience entry (dates as `YYYY-MM`). */
export type WorkExperienceData = {
    id: number;
    title: string;
    company: string;
    employment_type: string | null;
    location: string | null;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
    description: string | null;
};

export type EducationData = {
    id: number;
    institution: string;
    degree: string | null;
    field_of_study: string | null;
    start_year: number | null;
    end_year: number | null;
};

export type PnlEducationData = {
    major_id: number;
    major: string;
    study_program_id: number;
    study_program: string;
    level: string;
    entry_year: number;
    graduation_year: number;
};

/**
 * ProfileResource output. Optional keys are left out by the server when the
 * viewer may not see them (never hidden on the client).
 */
export type ProfileData = {
    id: number;
    username: string;
    name: string;
    photo_url: string | null;
    cover_url: string | null;
    headline: string | null;
    city: string | null;
    province: string | null;
    about: string | null;
    linkedin_url: string | null;
    website_url: string | null;
    social_links: Record<string, string>;
    skills: string[];
    is_verified_alumni: boolean;
    pnl_education: PnlEducationData | null;
    work_experiences: WorkExperienceData[];
    educations: EducationData[];
    email?: string;
    phone?: string | null;
    nim?: string | null;
    birth_date?: string | null;
    gender?: string | null;
    alumni_status?: string | null;
    visibility?: {
        show_email: boolean;
        show_phone: boolean;
        show_in_directory: boolean;
    };
};

export type ProfileCompletenessData = {
    percent: number;
    missing: string[];
};
