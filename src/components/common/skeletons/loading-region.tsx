"use client";
import { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";

/** Wraps a skeleton: screen readers hear one "Loading…" instead of the placeholder boxes. */
const LoadingRegion: FC<{ children: ReactNode; className?: string }> = ({ children, className }) => {
  const t = useTranslations("common.data");
  return (
    <div role="status" className="w-full">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden="true" className={className}>{children}</div>
    </div>
  );
};

export default LoadingRegion;
