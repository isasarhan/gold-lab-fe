"use client";
import type { FC } from "react";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronsUpDown, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { setLocale } from "@/i18n/actions";
import { isRtl, locales } from "@/i18n/config";
import { endSession } from "@/lib/end-session";
import { Role, type SessionUser } from "@/types/user";

const THEMES = [
  { value: "light", Icon: Sun },
  { value: "dark", Icon: Moon },
  { value: "system", Icon: Monitor },
] as const;

const isRole = (role?: string): role is Role =>
  (Object.values(Role) as string[]).includes(role ?? "");

/** First letters of the first and last word. The zero-width character keeps Arabic letters apart. */
const getInitials = (name: string) => {
  const words = name.split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => Array.from(word)[0].toUpperCase()).join("\u200c");
};

interface UserMenuProps {
  user?: SessionUser;
}

export const UserMenu: FC<UserMenuProps> = ({ user }) => {
  const t = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const { state, isMobile } = useSidebar();
  const [pending, startTransition] = useTransition();

  const rtl = isRtl(locale);
  const collapsed = state === "collapsed" && !isMobile;
  const name = user?.name?.trim() || user?.username || "";

  const handleLocaleChange = (next: string) =>
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu dir={rtl ? "rtl" : "ltr"}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              aria-label={name ? `${t("account.menu")}: ${name}` : t("account.menu")}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar>
                {user?.profileUrl && <AvatarImage src={user.profileUrl} alt="" />}
                <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs font-semibold">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-start leading-tight">
                <span className="truncate font-medium">{name}</span>
                {isRole(user?.role) && (
                  <span className="text-sidebar-foreground/70 truncate text-xs">
                    {t(`roles.${user.role}`)}
                  </span>
                )}
              </div>
              <ChevronsUpDown className="ms-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={collapsed ? (rtl ? "left" : "right") : "top"}
            align={collapsed ? "end" : "start"}
            sideOffset={8}
            className="w-(--radix-dropdown-menu-trigger-width) min-w-60"
          >
            <DropdownMenuLabel className="grid leading-tight">
              <span className="truncate">{name}</span>
              {user?.email && (
                <span className="text-muted-foreground truncate text-xs font-normal">
                  {user.email}
                </span>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuLabel className="text-muted-foreground text-xs">
              {t("language.label")}
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              aria-label={t("language.label")}
              value={locale}
              onValueChange={handleLocaleChange}
            >
              {locales.map((value) => (
                <DropdownMenuRadioItem key={value} value={value} disabled={pending}>
                  {t(`language.${value}`)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />

            <DropdownMenuLabel className="text-muted-foreground text-xs">
              {t("theme.label")}
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              aria-label={t("theme.label")}
              value={theme}
              onValueChange={setTheme}
            >
              {THEMES.map(({ value, Icon }) => (
                // Stay open, so the themes can be compared.
                <DropdownMenuRadioItem
                  key={value}
                  value={value}
                  onSelect={(event) => event.preventDefault()}
                >
                  {t(`theme.${value}`)}
                  <Icon className="text-muted-foreground ms-auto" />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />

            <DropdownMenuItem variant="destructive" onSelect={() => void endSession(queryClient)}>
              <LogOut className="rtl:-scale-x-100" />
              {t("account.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
