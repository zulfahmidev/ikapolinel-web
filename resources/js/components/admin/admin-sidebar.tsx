import { Link, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import {
    ArrowLeft,
    BookOpen,
    Briefcase,
    CalendarDays,
    ClipboardCheck,
    GraduationCap,
    History,
    LayoutDashboard,
    Newspaper,
    Settings,
    ShieldCheck,
    Tags,
    Users,
    UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';
import { LogoMark } from '@/components/site/site-logo';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { home } from '@/routes';
import admin from '@/routes/admin';

type MenuItem = {
    /** Translation key under `admin.nav.*`. */
    title: string;
    href: string;
    icon: LucideIcon;
    /** Pages built by later tasks stay hidden until they exist. */
    available: boolean;
    superAdminOnly?: boolean;
    /** Match only the exact URL (dashboard), not child pages. */
    exact?: boolean;
    /** Count from the shared `admin` prop shown next to the item. */
    badge?: 'pending_applications_count';
};

type MenuGroup = {
    title: string | null;
    items: MenuItem[];
};

const menu: MenuGroup[] = [
    {
        title: null,
        items: [
            {
                title: 'admin.nav.dashboard',
                href: admin.dashboard.url(),
                icon: LayoutDashboard,
                available: true,
                exact: true,
            },
        ],
    },
    {
        title: 'admin.nav.group_content',
        items: [
            {
                title: 'admin.nav.news',
                href: admin.news.index.url(),
                icon: Newspaper,
                available: true,
            },
            {
                title: 'admin.nav.news_categories',
                href: admin.newsCategories.index.url(),
                icon: Tags,
                available: true,
            },
            {
                title: 'admin.nav.events',
                href: admin.events.index.url(),
                icon: CalendarDays,
                available: true,
            },
            {
                title: 'admin.nav.communities',
                href: admin.communities.index.url(),
                icon: UsersRound,
                available: true,
            },
            {
                title: 'admin.nav.community_categories',
                href: admin.communityCategories.index.url(),
                icon: Tags,
                available: true,
            },
            {
                title: 'admin.nav.jobs',
                href: admin.jobs.index.url(),
                icon: Briefcase,
                available: true,
            },
        ],
    },
    {
        title: 'admin.nav.group_alumni',
        items: [
            {
                title: 'admin.nav.alumni_applications',
                href: admin.alumniApplications.index.url(),
                icon: ClipboardCheck,
                available: true,
                badge: 'pending_applications_count',
            },
            {
                title: 'admin.nav.users',
                href: admin.users.index.url(),
                icon: Users,
                available: true,
            },
        ],
    },
    {
        title: 'admin.nav.group_master',
        items: [
            {
                title: 'admin.nav.majors',
                href: admin.majors.index.url(),
                icon: GraduationCap,
                available: true,
            },
            {
                title: 'admin.nav.study_programs',
                href: admin.studyPrograms.index.url(),
                icon: BookOpen,
                available: true,
            },
        ],
    },
    {
        title: 'admin.nav.group_system',
        items: [
            {
                title: 'admin.nav.settings',
                href: admin.settings.edit.url(),
                icon: Settings,
                available: true,
            },
            {
                title: 'admin.nav.admins',
                href: admin.admins.index.url(),
                icon: ShieldCheck,
                available: true,
                superAdminOnly: true,
            },
            {
                title: 'admin.nav.audit_logs',
                href: admin.auditLogs.index.url(),
                icon: History,
                available: true,
                superAdminOnly: true,
            },
        ],
    },
];

const menuButtonClass =
    'max-lg:h-11 data-[active=true]:shadow-[inset_3px_0_0_var(--sidebar-primary)]';

export function AdminSidebar() {
    const { t } = useLaravelReactI18n();
    const { auth } = usePage().props;
    const counts = usePage().props.admin as
        | { pending_applications_count: number }
        | null
        | undefined;
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();
    const { isMobile, setOpenMobile } = useSidebar();
    const isSuperAdmin = auth.user?.is_super_admin ?? false;

    const closeOnMobile = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    const groups = menu
        .map((group) => ({
            ...group,
            items: group.items.filter(
                (item) =>
                    item.available && (!item.superAdminOnly || isSuperAdmin),
            ),
        }))
        .filter((group) => group.items.length > 0);

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            tooltip={t('admin.panel')}
                        >
                            <Link
                                href={admin.dashboard.url()}
                                onClick={closeOnMobile}
                            >
                                <LogoMark className="size-8" />
                                <span className="flex flex-col leading-tight">
                                    <span className="font-bold">
                                        {t('app.name')}
                                    </span>
                                    <span className="text-xs text-sidebar-foreground/70">
                                        {t('admin.panel')}
                                    </span>
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {groups.map((group) => (
                    <SidebarGroup key={group.title ?? 'main'}>
                        {group.title && (
                            <SidebarGroupLabel className="text-sidebar-foreground/60 uppercase">
                                {t(group.title)}
                            </SidebarGroupLabel>
                        )}
                        <SidebarMenu>
                            {group.items.map((item) => (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        asChild
                                        className={menuButtonClass}
                                        isActive={
                                            item.exact
                                                ? isCurrentUrl(item.href)
                                                : isCurrentOrParentUrl(
                                                      item.href,
                                                  )
                                        }
                                        tooltip={t(item.title)}
                                    >
                                        <Link
                                            href={item.href}
                                            prefetch
                                            onClick={closeOnMobile}
                                        >
                                            <item.icon />
                                            <span>{t(item.title)}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                    {item.badge &&
                                        (counts?.[item.badge] ?? 0) > 0 && (
                                            <SidebarMenuBadge className="rounded-full bg-sidebar-primary text-sidebar-primary-foreground">
                                                {counts?.[item.badge]}
                                            </SidebarMenuBadge>
                                        )}
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            className={menuButtonClass}
                            tooltip={t('admin.back_to_site')}
                        >
                            <Link href={home.url()}>
                                <ArrowLeft />
                                <span>{t('admin.back_to_site')}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
