/** Directory card (AlumniDirectoryController::card): no NIM, no contacts. */
export type AlumniCardData = {
    username: string;
    name: string;
    photo_url: string | null;
    cover_url: string | null;
    headline: string | null;
    city: string | null;
    study_program: string;
    level: string;
    entry_year: number;
};
