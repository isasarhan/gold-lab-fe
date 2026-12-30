"use client";
import { FC } from "react";
import { useTranslations } from "next-intl";
import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { cn } from "@/lib/utils";

export interface QueryErrorProps {
  error: unknown;
  onRetry: () => void;
  retrying?: boolean;
  /** Older data is still on screen: show a slim banner instead of a full block. */
  stale?: boolean;
}

const QueryError: FC<QueryErrorProps> = ({ error, onRetry, retrying, stale = false }) => {
  const t = useTranslations("common.data");
  const getErrorMessage = useErrorMessage();

  return (
    <div
      role="alert"
      className={cn(
        "flex rounded-xl border bg-card shadow-sm",
        stale
          ? "mb-3 flex-wrap items-center gap-3 border-destructive/30 px-4 py-2.5"
          : "min-h-48 flex-col items-center justify-center gap-3 p-6 text-center",
      )}
    >
      <TriangleAlert className={cn("shrink-0 text-destructive", stale ? "size-4" : "size-8")} />
      <div className={cn("text-sm", stale && "flex-1")}>
        <p className="font-medium">{stale ? t("refreshFailed") : t("loadFailed")}</p>
        {!stale && <p className="mt-1 whitespace-pre-line text-muted-foreground">{getErrorMessage(error)}</p>}
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onRetry} loading={retrying}>
        <RotateCw /> {t("retry")}
      </Button>
    </div>
  );
};

export default QueryError;
