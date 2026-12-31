"use client";
import React, { FC, ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Link from "next/link";
import QueryContent from "@/components/common/query-content";
import LoadingRegion from "@/components/common/skeletons/loading-region";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKarat } from "@/lib/currency";
import { useFactoryName } from "@/lib/factory-names";
import { latestClosingsOptions, sectionContentsOptions } from "@/queries/factory";
import { IFactorySection, IGoldBalance } from "@/types/factory";
import { DateTime, Grams, Ltr, Pieces } from "../components/gold-text";
import BrokenDialog from "./broken-dialog";

const Row: FC<{ title: ReactNode; detail: ReactNode; weight: number; count: number; action?: ReactNode }> = ({ title, detail, weight, count, action }) => (
  <li className="flex items-center justify-between gap-4 py-2.5 text-sm">
    <span>
      <span className="font-medium">{title}</span>
      <span className="block text-xs text-muted-foreground">{detail}</span>
      {action}
    </span>
    <span className="text-end font-medium">
      <Grams value={weight} />
      {count !== 0 && (
        <span className="block text-xs font-normal text-muted-foreground">
          <Pieces count={count} />
        </span>
      )}
    </span>
  </li>
);

const Contents: FC<{ section: string }> = ({ section }) => {
  const t = useTranslations("factory.overview");
  const name = useFactoryName();
  const query = useQuery(sectionContentsOptions(section));
  const skeleton = (
    <LoadingRegion className="space-y-2 py-3">
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-full" />
    </LoadingRegion>
  );

  return (
    <section>
      <h3 className="text-sm font-semibold">{t("contents")}</h3>
      <p className="text-xs text-muted-foreground">{t("contentsHint")}</p>
      <QueryContent query={query} skeleton={skeleton}>
        {(contents) => (
          <ul className="divide-y">
            {contents.map(({ line, karatGroup, form, color, weight, count }) => (
              <Row
                key={[line, karatGroup, form, color].join()}
                title={[name("forms", form), color && name("colors", color)].filter(Boolean).join(" · ")}
                detail={<><Ltr>{karatGroup}</Ltr> · {name("lines", line)}</>}
                weight={weight}
                count={count}
              />
            ))}
          </ul>
        )}
      </QueryContent>
    </section>
  );
};

export interface SectionDialogProps {
  section: IFactorySection;
  balances: IGoldBalance[];
  canModify: boolean;
  onClose: () => void;
}

/** Who holds the gold of one section, and for the vault and finished goods what it's made of. */
const SectionDialog: FC<SectionDialogProps> = ({ section, balances, canModify, onClose }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const sectionName = name("sections", section.code);
  const [broken, setBroken] = useState<IGoldBalance | null>(null);
  const { data: latest = [] } = useQuery(latestClosingsOptions());
  const lastCount = (employee?: string) => latest.find((row) => row.section === section.code && (row.employee ?? undefined) === employee);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{sectionName}</DialogTitle>
          <DialogDescription className="sr-only">{t("overview.details", { section: sectionName })}</DialogDescription>
        </DialogHeader>
        <section>
          {section.kind === "production" && <h3 className="text-sm font-semibold">{t("overview.workers")}</h3>}
          {balances.length ? (
            <ul className="divide-y">
              {balances.map((balance) => {
                const { employee, karatGroup, weight, karat, count } = balance;
                const counted = lastCount(employee?._id);
                return (
                <Row
                  key={`${employee?._id}-${karatGroup}`}
                  title={employee?.name ?? (section.kind === "production" ? t("form.sectionItself") : <Ltr>{karatGroup}</Ltr>)}
                  detail={
                    <>
                      {section.kind === "production" && <><Ltr>{karatGroup}</Ltr> · </>}
                      {t("overview.groupHint", { karat: formatKarat(karat) })}
                      {counted && <> · {t("closing.last")} <DateTime value={counted.date} /></>}
                    </>
                  }
                  weight={weight}
                  count={count}
                  action={
                    canModify && count > 0 && (
                      <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => setBroken(balance)}>
                        {t("broken.title")}
                      </Button>
                    )
                  }
                />
                );
              })}
            </ul>
          ) : (
            <p className="py-3 text-sm text-muted-foreground">{t("overview.empty")}</p>
          )}
        </section>
        {section.kind !== "production" && balances.length > 0 && <Contents section={section.code} />}
        <DialogFooter>
          {canModify && (
            <Button asChild variant="outline">
              <Link href={`/admin/factory/closing?section=${section.code}`}>{t("closing.title")}</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={`/admin/factory/movements?section=${section.code}`}>{t("overview.history")}</Link>
          </Button>
        </DialogFooter>
        {broken && <BrokenDialog section={section} balance={broken} onClose={() => setBroken(null)} />}
      </DialogContent>
    </Dialog>
  );
};

export default SectionDialog;
