import { Head } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    Briefcase,
    CalendarDays,
    Newspaper,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { PageHeader } from '@/components/admin/page-header';
import { StatCard } from '@/components/admin/stat-card';

type Props = {
    stats: {
        users: number;
        admins: number;
        news: number;
        news_published: number;
        events_upcoming: number;
        jobs_open: number;
    };
};

export default function Dashboard({ stats }: Props) {
    const { t } = useLaravelReactI18n();

    return (
        <>
            <Head title={t('admin.dashboard.title')} />
            <PageHeader title={t('admin.dashboard.title')} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label={t('admin.dashboard.users')}
                    value={stats.users}
                    icon={Users}
                />
                <StatCard
                    label={t('admin.dashboard.admins')}
                    value={stats.admins}
                    icon={ShieldCheck}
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
        </>
    );
}
