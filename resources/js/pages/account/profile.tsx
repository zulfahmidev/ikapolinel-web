import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ArrowLeft, Eye, Pencil } from 'lucide-react';
import { useState } from 'react';
import { PendingRecommendationsPreview } from '@/components/alumni/pending-recommendations-preview';
import { VerificationBanner } from '@/components/alumni/verification-banner';
import { AboutSection } from '@/components/profile/about-section';
import { ContactSection } from '@/components/profile/contact-section';
import { EducationSection } from '@/components/profile/education-section';
import { ExperienceSection } from '@/components/profile/experience-section';
import { HeaderEditModal } from '@/components/profile/header-edit-modal';
import { LatestJobsWidget } from '@/components/profile/latest-jobs-widget';
import { PnlEducationSection } from '@/components/profile/pnl-education-section';
import { PrivacySummary } from '@/components/profile/privacy-summary';
import { ProfileCompleteness } from '@/components/profile/profile-completeness';
import { ProfileHeader } from '@/components/profile/profile-header';
import { SkillsSection } from '@/components/profile/skills-section';
import { UpcomingEventsWidget } from '@/components/profile/upcoming-events-widget';
import { ViewAsToggle } from '@/components/profile/view-as-toggle';
import { Alert } from '@/components/site/alert';
import { Button } from '@/components/site/button';
import { Container } from '@/components/site/container';
import { SeoHead } from '@/components/site/seo-head';
import { show as profileShow } from '@/routes/profile';
import type {
    EventCardData,
    JobCardData,
    Option,
    ProfileCompletenessData,
    ProfileData,
    RecommendationCardData,
    VerificationData,
} from '@/types';

type Props = {
    profile: ProfileData;
    /** `alumni` while previewing the profile as another alumnus sees it. */
    viewAs: 'alumni' | null;
    completeness: ProfileCompletenessData;
    upcomingEvents: EventCardData[];
    latestJobs: JobCardData[];
    majors: Option[];
    employmentTypes: string[];
    /** Null while previewing as another alumnus. */
    verification: VerificationData | null;
    pendingRecommendations: RecommendationCardData[];
    pendingRecommendationsCount: number;
};

/**
 * "Profil Saya", the user's home page (DESIGN.md 3.5). Mobile order:
 * header → verification card → recommendation requests →
 * completeness → sections → privacy & view-as → events → jobs.
 */
export default function MyProfile({
    profile,
    viewAs,
    completeness,
    upcomingEvents,
    latestJobs,
    majors,
    employmentTypes,
    verification,
    pendingRecommendations,
    pendingRecommendationsCount,
}: Props) {
    const { t } = useLaravelReactI18n();
    const [editingHeader, setEditingHeader] = useState(false);
    const [editingPnl, setEditingPnl] = useState(false);
    const previewing = viewAs === 'alumni';
    const editable = !previewing;

    return (
        <>
            <SeoHead title={t('profile.title')} noindex />
            <Container className="py-6 md:py-10">
                {previewing && (
                    <Alert
                        variant="info"
                        className="mb-6"
                        title={t('profile.view_as.banner_title')}
                        action={
                            <Button asChild variant="dark" size="sm">
                                <Link href={profileShow()}>
                                    <ArrowLeft aria-hidden="true" />
                                    {t('profile.view_as.back')}
                                </Link>
                            </Button>
                        }
                    >
                        {t('profile.view_as.banner')}
                    </Alert>
                )}

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="flex min-w-0 flex-col gap-6">
                        <ProfileHeader
                            profile={profile}
                            actions={
                                editable ? (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setEditingHeader(true)}
                                    >
                                        <Pencil aria-hidden="true" />
                                        {t('profile.edit')}
                                    </Button>
                                ) : undefined
                            }
                        />

                        {editable && verification && (
                            <VerificationBanner
                                verification={verification}
                                onCompletePnl={() => setEditingPnl(true)}
                            />
                        )}
                        {editable && (
                            <PendingRecommendationsPreview
                                requests={pendingRecommendations}
                                total={pendingRecommendationsCount}
                            />
                        )}

                        {editable && (
                            <ProfileCompleteness
                                completeness={completeness}
                                className="lg:hidden"
                            />
                        )}

                        <AboutSection profile={profile} editable={editable} />
                        <PnlEducationSection
                            profile={profile}
                            majors={majors}
                            editable={editable}
                            locked={verification?.status === 'pending'}
                            open={editingPnl}
                            onOpenChange={setEditingPnl}
                        />
                        <ExperienceSection
                            profile={profile}
                            employmentTypes={employmentTypes}
                            editable={editable}
                        />
                        <EducationSection
                            profile={profile}
                            editable={editable}
                        />
                        <SkillsSection profile={profile} editable={editable} />
                        <ContactSection profile={profile} editable={editable} />
                    </div>

                    <aside className="flex min-w-0 flex-col gap-6">
                        {editable && (
                            <ProfileCompleteness
                                completeness={completeness}
                                className="hidden lg:flex"
                            />
                        )}
                        {editable && profile.visibility && (
                            <PrivacySummary visibility={profile.visibility} />
                        )}
                        {editable ? (
                            <ViewAsToggle />
                        ) : (
                            <Button asChild variant="outline">
                                <Link href={profileShow()}>
                                    <Eye aria-hidden="true" />
                                    {t('profile.view_as.back')}
                                </Link>
                            </Button>
                        )}
                        <UpcomingEventsWidget events={upcomingEvents} />
                        <LatestJobsWidget jobs={latestJobs} />
                    </aside>
                </div>
            </Container>

            {editable && (
                <HeaderEditModal
                    profile={profile}
                    open={editingHeader}
                    onOpenChange={setEditingHeader}
                />
            )}
        </>
    );
}
