"use client";
import * as React from "react";
import { ChevronRight, GalleryVerticalEnd } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { generateSidebar, type NavLink } from "./data";
import { UserMenu } from "./user-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { isRtl } from "@/i18n/config";
import type { SessionUser } from "@/types/user";

interface AdminSidebarProps extends React.ComponentProps<typeof Sidebar> {
  /** From the server, so the name and links are there before the browser has loaded the session. */
  initialUser?: SessionUser;
}

export function AdminSidebar({ initialUser, ...props }: AdminSidebarProps) {
  const t = useTranslations("common.sidebar");
  const pathName = usePathname();
  const side = isRtl(useLocale()) ? "right" : "left";
  const { data: session } = useSession();
  const user = session?.user ?? initialUser;
  const { navMain } = generateSidebar(pathName, user?.role);
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  // Kept here, because the groups unmount when the sidebar collapses to icons.
  const [closedGroups, setClosedGroups] = React.useState<string[]>([]);

  const renderLink = (link: NavLink) => (
    <SidebarMenuItem key={link.url}>
      <SidebarMenuButton
        asChild
        isActive={link.isActive}
        tooltip={{ children: t(`pages.${link.page}`), side: side === "right" ? "left" : "right" }}
      >
        <Link
          href={link.url}
          aria-current={link.isActive ? "page" : undefined}
          onClick={() => setOpenMobile(false)}
        >
          {link.icon}
          <span>{t(`pages.${link.page}`)}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar side={side} collapsible="icon" {...props}>
      <SidebarHeader className="flex-row items-center">
        {!collapsed && (
          <Link
            href="/admin/dashboard"
            onClick={() => setOpenMobile(false)}
            className="ring-sidebar-ring flex min-w-0 flex-1 items-center gap-2 rounded-md p-1 outline-hidden focus-visible:ring-2"
          >
            <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </span>
            <span className="truncate font-semibold">Gold Lab</span>
          </Link>
        )}
        <SidebarTrigger
          label={t("toggle")}
          variant="ghost"
          className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:hover:bg-sidebar-accent size-8"
        />
      </SidebarHeader>

      <SidebarContent className="gap-0 group-data-[collapsible=icon]:overflow-auto group-data-[collapsible=icon]:[scrollbar-width:none]">
        {navMain.map((item, index) => {
          // Dashboard: a page of its own, not a group.
          if (!("items" in item)) {
            return (
              <SidebarGroup key={item.page} className="py-1">
                <SidebarMenu>{renderLink(item)}</SidebarMenu>
              </SidebarGroup>
            );
          }

          if (collapsed) {
            return (
              <React.Fragment key={item.group}>
                {index > 0 && <SidebarSeparator className="data-[orientation=horizontal]:w-auto" />}
                <SidebarGroup className="py-1">
                  <SidebarMenu aria-label={t(`groups.${item.group}`)}>{item.items.map(renderLink)}</SidebarMenu>
                </SidebarGroup>
              </React.Fragment>
            );
          }

          return (
            <Collapsible
              key={item.group}
              open={!closedGroups.includes(item.group)}
              onOpenChange={(open) =>
                setClosedGroups((closed) =>
                  open ? closed.filter((group) => group !== item.group) : [...closed, item.group]
                )
              }
              className="group/collapsible"
            >
              <SidebarGroup className="py-1">
                <SidebarGroupLabel
                  asChild
                  className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm"
                >
                  <CollapsibleTrigger>
                    {t(`groups.${item.group}`)}
                    <ChevronRight className="ms-auto transition-transform group-data-[state=open]/collapsible:rotate-90 rtl:rotate-180 rtl:group-data-[state=open]/collapsible:rotate-90" />
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenuSub>{item.items.map(renderLink)}</SidebarMenuSub>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border border-t">
        <UserMenu user={user} />
      </SidebarFooter>
      <SidebarRail aria-label={t("toggle")} title={t("toggle")} />
    </Sidebar>
  );
}
