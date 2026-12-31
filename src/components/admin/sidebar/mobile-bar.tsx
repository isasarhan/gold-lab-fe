"use client";
import type { FC } from "react";
import { useTranslations } from "next-intl";
import { SidebarTrigger } from "@/components/ui/sidebar";

/** Phones only: the sidebar is a hidden drawer there, so the page needs a button that opens it. */
export const MobileBar: FC = () => {
  const t = useTranslations("common.sidebar");

  return (
    <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4 md:hidden">
      <SidebarTrigger label={t("toggle")} />
      <span className="font-semibold">Gold Lab</span>
    </div>
  );
};
