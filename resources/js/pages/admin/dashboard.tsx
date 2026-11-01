import { Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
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
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('admin.dashboard.title')} />
            <PageHeader title={t('admin.dashboard.title')} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    label={t('admin.dashboard.verified_alumni')}
                    value={stats.verified_alumni}
                    icon={BadgeCheck}
                />
                <StatCard
                    label={t('admin.dashboard.pending_applications')}
                    value={stats.pending_applications}
                    icon={ClipboardCheck}
                />
                <StatCard
                    label={t('admin.dashboard.users')}
                    value={stats.users}
                    description={t('admin.dashboard.admins_count', {
                        count: String(stats.admins),
                    })}
                    icon={Users}
                />
                <StatCard
                    label={t('admin.dashboard.news')}
                    value={stats.news}
                    description={t('admin.dashboard.news_published', {
                        count: String(stats.news_published),
                    })}
                    icon={Newspaper}
                />
                <StatCard
                    label={t('admin.dashboard.events_upcoming')}
                    value={stats.events_upcoming}
                    icon={CalendarDays}
                />
                <StatCard
                    label={t('admin.dashboard.jobs_open')}
                    value={stats.jobs_open}
                    icon={Briefcase}
                />
            </div>
            {/* Two small charts on one shared shape instead of a dual-series chart. */}
            <div className="grid gap-4 lg:grid-cols-2">
                <MonthlyBarChart
                    title={t('admin.dashboard.chart_registrations')}
                    unit={t('admin.dashboard.unit_registrations')}
                    data={chart.map((m) => ({
                        month: m.month,
                        value: m.registrations,
                    }))}
                />
                <MonthlyBarChart
                    title={t('admin.dashboard.chart_verifications')}
                    unit={t('admin.dashboard.unit_verifications')}
                    data={chart.map((m) => ({
                        month: m.month,
                        value: m.verifications,
                    }))}
                />
            </div>
        </>
    );
}
