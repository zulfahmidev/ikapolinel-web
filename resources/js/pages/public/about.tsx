import { Link } from '@inertiajs/react';
import { BadgeCheck, CalendarDays, Newspaper, UsersRound } from 'lucide-react';
import { Button } from '@/components/site/button';
import { Card } from '@/components/site/card';
import { Container } from '@/components/site/container';
import { SectionHeading } from '@/components/site/section-heading';
import { SeoHead } from '@/components/site/seo-head';
import { register } from '@/routes';

const POINTS = [
    {
        title: 'Jejaring alumni',
        text: 'Temukan teman seangkatan dan seprodi lewat direktori alumni.',
        icon: UsersRound,
    },
    {
        title: 'Terverifikasi sesama alumni',
        text: 'Status alumni dikonfirmasi lewat rekomendasi alumni yang mengenal Anda.',
        icon: BadgeCheck,
    },
    {
        title: 'Acara & komunitas',
        text: 'Ikuti reuni, seminar, dan kegiatan komunitas alumni.',
        icon: CalendarDays,
    },
    {
        title: 'Kabar & lowongan',
        text: 'Berita kampus, kabar alumni, dan informasi lowongan kerja terbaru.',
        icon: Newspaper,
    },
];

/** Static "Tentang IKAPNL" page. */
export default function About() {
    return (
        <>
            <SeoHead
                title="Tentang IKAPNL"
                description="Ikatan Alumni Politeknik Negeri Lhokseumawe (IKAPNL) adalah wadah silaturahmi dan kolaborasi alumni PNL."
            />
            <Container className="flex max-w-4xl flex-col gap-10 py-12 md:py-16">
                <SectionHeading
                    as="h1"
                    title="Tentang IKAPNL"
                    subtitle="Ikatan Alumni Politeknik Negeri Lhokseumawe (IKAPNL) adalah wadah silaturahmi dan kolaborasi alumni PNL."
                />
                <p className="text-body">
                    Website ini menghubungkan alumni dari semua jurusan dan
                    angkatan: berbagi kabar, mengikuti acara, menemukan lowongan
                    kerja, dan saling mengenal kembali lewat direktori alumni
                    yang hanya terbuka bagi alumni terverifikasi.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                    {POINTS.map(({ title, text, icon: Icon }) => (
                        <Card key={title} className="flex gap-4 p-5">
                            <Icon
                                className="size-6 shrink-0 text-ink"
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <div>
                                <h2 className="font-bold text-ink">{title}</h2>
                                <p className="mt-1 text-sm text-body">{text}</p>
                            </div>
                        </Card>
                    ))}
                </div>
                <div>
                    <Button asChild size="lg">
                        <Link href={register()}>Bergabung sekarang</Link>
                    </Button>
                </div>
            </Container>
        </>
    );
}
