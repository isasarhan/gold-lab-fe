import { cookies } from "next/headers";
import { AdminSidebar } from "@/components/admin/sidebar";
import { MobileBar } from "@/components/admin/sidebar/mobile-bar";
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

    // Written by ui/sidebar.tsx. Read here so a collapsed sidebar doesn't open and close on load.
    const sidebarOpen = (await cookies()).get("sidebar_state")?.value !== "false";

    return (
        <SidebarProvider defaultOpen={sidebarOpen}>
            <AdminSidebar initialUser={session?.user} />
            {/* min-w-0: a wide table scrolls inside its card instead of widening the page. */}
            <SidebarInset className="min-w-0">
                <MobileBar />
                <div className="w-full p-7">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
