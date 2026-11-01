/**
 * Shape of the shared Inertia prop `auth.user` (HandleInertiaRequests).
 */
export type AuthUser = {
    id: number;
    name: string;
    email: string;
    username: string | null;
    avatar_url: string | null;
    roles: string[];
    is_admin: boolean;
    is_super_admin: boolean;
    is_verified_alumni: boolean;
    has_pending_recommendations: boolean;
    email_verified_at: string | null;
};

/** @deprecated use AuthUser */
export type User = AuthUser;

export type Auth = {
    user: AuthUser | null;
};

export type Flash = {
    success?: string | null;
    error?: string | null;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
