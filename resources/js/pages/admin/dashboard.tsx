import { Head } from '@inertiajs/react';
import {
    BadgeCheck,
    Briefcase,
    CalendarDays,
    ClipboardCheck,
    Newspaper,
    Users,
} from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { MonthlyBarChart } from '@/components/admin/monthly-bar-chart';
import { StatCard } from '@/components/admin/stat-card';

type Props = {
    stats: {
        users: number;
        admins: number;
        news: number;
        news_published: number;
        events_upcoming: number;
        jobs_open: number;
        verified_alumni: number;
        pending_applications: number;
    };
    chart: { month: string; registrations: number; verifications: number }[];
};

export default function Dashboard({ stats, chart }: Props) {
    return (
        <>
            <Head title="Dashboard" />
            <PageHeader title="Dashboard" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    label="Alumni terverifikasi"
                    value={stats.verified_alumni}
                    icon={BadgeCheck}
                />
                <StatCard
                    label="Pengajuan menunggu"
                    value={stats.pending_applications}
                    icon={ClipboardCheck}
                />
                <StatCard
                    label="Pengguna terdaftar"
                    value={stats.users}
                    description={`${String(stats.admins)} admin`}
                    icon={Users}
                />
                <StatCard
                    label="Berita"
                    value={stats.news}
                    description={`${String(stats.news_published)} terbit`}
                    icon={Newspaper}
                />
                <StatCard
                    label="Acara akan datang"
                    value={stats.events_upcoming}
                    icon={CalendarDays}
                />
                <StatCard
                    label="Lowongan dibuka"
                    value={stats.jobs_open}
                    icon={Briefcase}
                />
            </div>
            {/* Two small charts on one shared shape instead of a dual-series chart. */}
            <div className="grid gap-4 lg:grid-cols-2">
                <MonthlyBarChart
                    title="Pendaftaran akun per bulan"
                    unit="pendaftaran"
                    data={chart.map((m) => ({
                        month: m.month,
                        value: m.registrations,
                    }))}
                />
                <MonthlyBarChart
                    title="Verifikasi alumni per bulan"
                    unit="verifikasi"
                    data={chart.map((m) => ({
                        month: m.month,
                        value: m.verifications,
                    }))}
                />
            </div>
        </>
    );
}
