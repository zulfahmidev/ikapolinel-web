import { Link } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { BadgeCheck, CalendarDays, Newspaper, UsersRound } from 'lucide-react';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { SectionHeading } from '@/components/site/section-heading';
import { SeoHead } from '@/components/site/seo-head';
import { register } from '@/routes';

const POINTS = [
    { key: 'connect', icon: UsersRound },
    { key: 'verified', icon: BadgeCheck },
    { key: 'events', icon: CalendarDays },
    { key: 'news', icon: Newspaper },
] as const;

/** Static "Tentang IKAPNL" page; text comes from lang/id.json (`about.*`). */
export default function About() {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <SeoHead title={t('about.title')} description={t('about.intro')} />
            <Container className="flex max-w-4xl flex-col gap-10 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title={t('about.title')}
                    subtitle={t('about.intro')}
                />
                <p className="text-body">{t('about.body')}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                    {POINTS.map(({ key, icon: Icon }) => (
                        <Card key={key} className="flex gap-4 p-5">
                            <Icon
                                className="size-6 shrink-0 text-ink"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <div>
                                <h2 className="font-bold text-ink">
                                    {t(`about.points.${key}.title`)}
                                </h2>
                                <p className="mt-1 text-sm text-body">
                                    {t(`about.points.${key}.text`)}
                                </p>
                            </div>
                        </Card>
                    ))}
                </div>
                <div>
                    <Button asChild size="lg">
                        <Link href={register()}>{t('about.cta')}</Link>
                    </Button>
                </div>
            </Container>
        </>
    );
}
