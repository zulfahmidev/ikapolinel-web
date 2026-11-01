import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminHeader } from '@/components/admin/admin-header';
import type { AdminBreadcrumb } from '@/components/admin/admin-header';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { FlashToaster } from '@/components/admin/flash-toaster';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function AdminLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: AdminBreadcrumb[];
    children: ReactNode;
}) {
    const { sidebarOpen } = usePage().props;

    return (
        <TooltipProvider delayDuration={0}>
            <SidebarProvider defaultOpen={sidebarOpen}>
                <AdminSidebar />
                <SidebarInset className="min-w-0 overflow-x-clip bg-surface">
                    <AdminHeader breadcrumbs={breadcrumbs} />
                    <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
                        {children}
                    </div>
                </SidebarInset>
                <FlashToaster />
                <Toaster />
            </SidebarProvider>
        </TooltipProvider>
    );
}
