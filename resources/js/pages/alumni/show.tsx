import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { Mail, MessageCircle, Pencil } from 'lucide-react';
import { AboutSection } from '@/components/profile/about-section';
import { ContactSection } from '@/components/profile/contact-section';
import { EducationSection } from '@/components/profile/education-section';
import { ExperienceSection } from '@/components/profile/experience-section';
import { whatsappUrl } from '@/components/profile/format';
import { PnlEducationSection } from '@/components/profile/pnl-education-section';
import { ProfileHeader } from '@/components/profile/profile-header';
import { SkillsSection } from '@/components/profile/skills-section';
import { Avatar } from '@/components/site/avatar';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { SeoHead } from '@/components/site/seo-head';
import { cn } from '@/lib/utils';
import { show as alumniShow } from '@/routes/alumni';
import { show as profileShow } from '@/routes/profile';
import type { ProfileData } from '@/types';

type RelatedAlumnus = {
    username: string;
    name: string;
    photo_url: string | null;
    headline: string | null;
};

type Props = {
    profile: ProfileData;
    related: RelatedAlumnus[];
    isOwn: boolean;
};

/** Another user's profile, read-only (DESIGN.md 3.5); never indexed. */
export default function AlumniShow({ profile, related, isOwn }: Props) {
    const { t } = useLaravelReactI18n();
    const whatsapp = profile.phone ? whatsappUrl(profile.phone) : null;

    return (
        <>
            <SeoHead title={profile.name} noindex />
            <Container
                className={cn(
                    'py-6 md:py-10',
                    related.length === 0 && 'max-w-4xl',
                )}
            >
                <div
                    className={cn(
                        'grid gap-6',
                        related.length > 0 &&
                            'lg:grid-cols-[minmax(0,1fr)_320px]',
                    )}
                >
                    <div className="flex min-w-0 flex-col gap-6">
                        <ProfileHeader
                            profile={profile}
                            actions={
                                isOwn ? (
                                    <Button asChild variant="outline" size="sm">
                                        <Link href={profileShow()}>
                                            <Pencil aria-hidden="true" />
                                            {t('profile.edit')}
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        {whatsapp && (
                                            <Button
                                                asChild
                                                variant="dark"
                                                size="sm"
                                            >
                                                <a
                                                    href={whatsapp}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <MessageCircle aria-hidden="true" />
                                                    {t(
                                                        'profile.contact.whatsapp',
                                                    )}
                                                </a>
                                            </Button>
                                        )}
                                        {profile.email && (
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                            >
                                                <a
                                                    href={`mailto:${profile.email}`}
                                                >
                                                    <Mail aria-hidden="true" />
                                                    {t('profile.contact.email')}
                                                </a>
                                            </Button>
                                        )}
                                    </>
                                )
                            }
                        />
                        <AboutSection profile={profile} />
                        <PnlEducationSection profile={profile} />
                        <ExperienceSection profile={profile} />
                        <EducationSection profile={profile} />
                        <SkillsSection profile={profile} />
                        <ContactSection profile={profile} />
                    </div>

                    {related.length > 0 && (
                        <aside>
                            <Card className="flex flex-col gap-4 p-5">
                                <h2 className="font-bold text-ink">
                                    {t('profile.related.title')}
                                </h2>
                                <ul className="flex flex-col gap-3">
                                    {related.map((person) => (
                                        <li key={person.username}>
                                            <Link
                                                href={alumniShow(
                                                    person.username,
                                                )}
                                                className="group flex items-center gap-3"
                                            >
                                                <Avatar
                                                    src={person.photo_url}
                                                    name={person.name}
                                                    size="sm"
                                                />
                                                <span className="flex min-w-0 flex-col">
                                                    <span className="truncate font-semibold text-ink group-hover:underline">
                                                        {person.name}
                                                    </span>
                                                    {person.headline && (
                                                        <span className="truncate text-sm text-body">
                                                            {person.headline}
                                                        </span>
                                                    )}
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        </aside>
                    )}
                </div>
            </Container>
        </>
    );
}
