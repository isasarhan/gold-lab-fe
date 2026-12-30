import AdminHeader from "@/components/admin/header";
import { AdminSidebar } from "@/components/admin/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { auth } from "@/auth";
import { logger } from "@/lib/logging";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // Per-request on the server (Sentry keeps it on the request's isolation scope).
    const session = await auth();
    logger.setUser(session?.user?._id ? { id: session.user._id, role: session.user.role?.toString() } : null);

    return (
        <SidebarProvider>
            <AdminSidebar />
            <SidebarInset>
               <AdminHeader/>
                <div className="w-full p-7">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
