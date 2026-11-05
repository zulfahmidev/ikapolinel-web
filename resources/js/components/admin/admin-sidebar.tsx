import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpen,
    Briefcase,
    CalendarDays,
    ClipboardCheck,
    GraduationCap,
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
    /** Menu label. */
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
                title: 'Dashboard',
                href: admin.dashboard.url(),
                icon: LayoutDashboard,
                available: true,
                exact: true,
            },
        ],
    },
    {
        title: 'Konten',
        items: [
            {
                title: 'Berita',
                href: admin.news.index.url(),
                icon: Newspaper,
                available: true,
            },
            {
                title: 'Kategori Berita',
                href: admin.newsCategories.index.url(),
                icon: Tags,
                available: true,
            },
            {
                title: 'Acara',
                href: admin.events.index.url(),
                icon: CalendarDays,
                available: true,
            },
            {
                title: 'Komunitas',
                href: admin.communities.index.url(),
                icon: UsersRound,
                available: true,
            },
            {
                title: 'Kategori Komunitas',
                href: admin.communityCategories.index.url(),
                icon: Tags,
                available: true,
            },
            {
                title: 'Lowongan',
                href: admin.jobs.index.url(),
                icon: Briefcase,
                available: true,
            },
        ],
    },
    {
        title: 'Alumni',
        items: [
            {
                title: 'Pengajuan',
                href: admin.alumniApplications.index.url(),
                icon: ClipboardCheck,
                available: true,
                badge: 'pending_applications_count',
            },
            {
                title: 'Pengguna',
                href: admin.users.index.url(),
                icon: Users,
                available: true,
            },
        ],
    },
    {
        title: 'Master',
        items: [
            {
                title: 'Jurusan',
                href: admin.majors.index.url(),
                icon: GraduationCap,
                available: true,
            },
            {
                title: 'Prodi',
                href: admin.studyPrograms.index.url(),
                icon: BookOpen,
                available: true,
            },
        ],
    },
    {
        title: 'Sistem',
        items: [
            {
                title: 'Pengaturan',
                href: admin.settings.edit.url(),
                icon: Settings,
                available: true,
            },
            {
                title: 'Kelola Admin',
                href: admin.admins.index.url(),
                icon: ShieldCheck,
                available: true,
                superAdminOnly: true,
            },
        ],
    },
];

const menuButtonClass =
    'max-lg:h-11 data-[active=true]:shadow-[inset_3px_0_0_var(--sidebar-primary)]';

export function AdminSidebar() {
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
                            tooltip="Admin Panel"
                        >
                            <Link
                                href={admin.dashboard.url()}
                                onClick={closeOnMobile}
                            >
                                <LogoMark className="size-8" />
                                <span className="flex flex-col leading-tight">
                                    <span className="font-bold">IKAPNL</span>
                                    <span className="text-xs text-sidebar-foreground/70">
                                        Admin Panel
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
                                {group.title}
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
                                        tooltip={item.title}
                                    >
                                        <Link
                                            href={item.href}
                                            prefetch
                                            onClick={closeOnMobile}
                                        >
                                            <item.icon />
                                            <span>{item.title}</span>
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
                            tooltip="Ke situs"
                        >
                            <Link href={home.url()}>
                                <ArrowLeft />
                                <span>Ke situs</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
