import { Link, router, usePage } from '@inertiajs/react';
import { useLaravelReactI18n } from 'laravel-react-i18n';
import { ArrowLeft, LogOut, UserRound } from 'lucide-react';
import { Fragment } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useInitials } from '@/hooks/use-initials';
import { home, logout } from '@/routes';
import admin from '@/routes/admin';
import { show as profileShow } from '@/routes/profile';

export type AdminBreadcrumb = {
    /** Translation key. */
    title: string;
    href?: string;
};

export function AdminHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: AdminBreadcrumb[];
}) {
    const { t } = useLaravelReactI18n();
    const { auth } = usePage().props;
    const getInitials = useInitials();
    const items: AdminBreadcrumb[] = [
        { title: 'admin.panel', href: admin.dashboard.url() },
        ...breadcrumbs,
    ];

    return (
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
            <SidebarTrigger
                className="-ml-1 size-11 md:size-9"
                aria-label={t('admin.toggle_sidebar')}
            />
            <Separator orientation="vertical" className="mr-1 h-5!" />

            <Breadcrumb className="min-w-0 flex-1">
                <BreadcrumbList className="flex-nowrap">
                    {items.map((item, index) => {
                        const isLast = index === items.length - 1;

                        return (
                            <Fragment key={`${item.title}-${index}`}>
                                <BreadcrumbItem
                                    className={
                                        isLast
                                            ? 'min-w-0'
                                            : 'hidden shrink-0 md:inline-flex'
                                    }
                                >
                                    {isLast || !item.href ? (
                                        <BreadcrumbPage className="truncate">
                                            {t(item.title)}
                                        </BreadcrumbPage>
                                    ) : (
                                        <BreadcrumbLink asChild>
                                            <Link href={item.href}>
                                                {t(item.title)}
                                            </Link>
                                        </BreadcrumbLink>
                                    )}
                                </BreadcrumbItem>
                                {!isLast && (
                                    <BreadcrumbSeparator className="hidden md:block" />
                                )}
                            </Fragment>
                        );
                    })}
                </BreadcrumbList>
            </Breadcrumb>

            {auth.user && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="size-11 rounded-full p-0"
                            aria-label={t('admin.account_menu')}
                        >
                            <Avatar className="size-9">
                                <AvatarImage
                                    src={auth.user.avatar_url ?? undefined}
                                    alt={auth.user.name}
                                />
                                <AvatarFallback className="bg-secondary text-sm text-secondary-foreground">
                                    {getInitials(auth.user.name)}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                        <DropdownMenuLabel className="font-normal">
                            <p className="truncate text-sm font-semibold text-ink">
                                {auth.user.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {auth.user.email}
                            </p>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={profileShow.url()} className="min-h-11">
                                <UserRound />
                                {t('admin.my_profile')}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={home.url()} className="min-h-11">
                                <ArrowLeft />
                                {t('admin.back_to_site')}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link
                                href={logout()}
                                as="button"
                                className="min-h-11 w-full"
                                onClick={() => router.flushAll()}
                            >
                                <LogOut />
                                {t('admin.logout')}
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </header>
    );
}
