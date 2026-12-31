"use client";
import React, { FC, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Coins, Weight } from "lucide-react";
import { useTranslations } from "next-intl";
import QueryContent from "@/components/common/query-content";
import SummaryCard from "@/components/common/summary-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatExactGrams, formatKarat } from "@/lib/currency";
import { useFactoryName } from "@/lib/factory-names";
import { cn } from "@/lib/utils";
import { factoryLinesOptions, factorySectionsOptions, goldBalancesOptions } from "@/queries/factory";
import { IFactorySection, IGoldBalance } from "@/types/factory";
import { Karat } from "@/types/invoice";
import { Grams, Ltr, Pieces } from "../components/gold-text";
import SectionDialog from "./section-dialog";
import OverviewSkeleton, { SECTIONS_LAYOUT, TOTALS_LAYOUT } from "./skeleton";

const sum = (rows: IGoldBalance[], field: "weight" | "pure" | "count") => rows.reduce((total, row) => total + row[field], 0);

const KARATS = Object.values(Karat);

const Totals: FC<{ balances: IGoldBalance[] }> = ({ balances }) => {
  const t = useTranslations("factory.overview");
  return (
    <div className={TOTALS_LAYOUT}>
      <SummaryCard
        title={t("totalPure")}
        description={t("totalPureHint")}
        value={formatExactGrams(sum(balances, "pure"))}
        icon={<Coins />}
        tone="gold"
      />
      {KARATS.map((karat) => {
        const rows = balances.filter(({ karatGroup }) => karatGroup === karat);
        const weight = sum(rows, "weight");
        return (
          <SummaryCard
            key={karat}
            title={karat}
            // The same as the API's averageFineness: pure gold is counted in 995.
            description={weight > 0 ? t("groupHint", { karat: formatKarat((sum(rows, "pure") * 995) / weight) }) : t("empty")}
            value={formatExactGrams(weight)}
            icon={<Weight />}
            tone="gold"
          />
        );
      })}
    </div>
  );
};

const SectionCard: FC<{ section: IFactorySection; balances: IGoldBalance[]; onOpen: () => void }> = ({ section, balances, onOpen }) => {
  const t = useTranslations("factory.overview");
  const name = useFactoryName();
  const pieces = sum(balances, "count");

  return (
    <Card className={cn("relative gap-3 p-4 transition-shadow hover:shadow-md", !balances.length && "bg-muted/40 shadow-none")}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">
          {/* Covers the whole card, so all of it opens the section. */}
          <button type="button" onClick={onOpen} className="cursor-pointer text-start after:absolute after:inset-0 after:rounded-xl">
            {name("sections", section.code)}
          </button>
        </h2>
        {pieces > 0 && (
          <span className="text-sm text-muted-foreground">
            <Pieces count={pieces} />
          </span>
        )}
      </div>
      {balances.length ? (
        <dl className="space-y-1 text-sm">
          {KARATS.map((karat) => {
            const rows = balances.filter(({ karatGroup }) => karatGroup === karat);
            return rows.length ? (
              <div key={karat} className="flex justify-between gap-3">
                <dt className="text-muted-foreground"><Ltr>{karat}</Ltr></dt>
                <dd className="font-medium"><Grams value={sum(rows, "weight")} /></dd>
              </div>
            ) : null;
          })}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      )}
    </Card>
  );
};

/** All the gold in the factory now, by section. */
const FactoryOverviewModule: FC<{ canModify: boolean }> = ({ canModify }) => {
  const t = useTranslations("factory.overview");
  const name = useFactoryName();
  const { searchParams, setFilter, removeFilters } = useUrlFilters();
  const line = searchParams.get("line") || undefined;
  const { data: lines = [] } = useQuery(factoryLinesOptions());
  const sections = useQuery(factorySectionsOptions());
  const balances = useQuery(goldBalancesOptions(line));
  const [open, setOpen] = useState<IFactorySection | null>(null);

  return (
    <div className="space-y-4 pb-7">
      <div className="flex flex-wrap gap-2">
        {[undefined, ...lines.map(({ code }) => code)].map((code) => (
          <Button
            key={code ?? "all"}
            type="button"
            size="sm"
            variant={line === code ? "default" : "outline"}
            aria-pressed={line === code}
            onClick={() => (code ? setFilter("line", code) : removeFilters(["line"]))}
          >
            {code ? name("lines", code) : t("allLines")}
          </Button>
        ))}
      </div>
      {line && <p className="text-sm text-muted-foreground">{t("lineHint", { line: name("lines", line) })}</p>}
      <QueryContent query={sections} skeleton={<OverviewSkeleton />}>
        {(sections) => (
          <QueryContent query={balances} skeleton={<OverviewSkeleton />}>
            {(rows) => {
              const of = ({ code }: IFactorySection) => rows.filter(({ section }) => section === code);
              const shown = sections.filter(
                ({ kind, lines }) => kind !== "external" && kind !== "loss" && (!line || lines.includes(line)),
              );
              return (
                <div className={cn("space-y-4 transition-opacity", balances.isPlaceholderData && "opacity-60")}>
                  <Totals balances={rows} />
                  <div className={SECTIONS_LAYOUT}>
                    {shown.map((section) => (
                      <SectionCard key={section.code} section={section} balances={of(section)} onOpen={() => setOpen(section)} />
                    ))}
                  </div>
                  {open && <SectionDialog section={open} balances={of(open)} canModify={canModify && !line} onClose={() => setOpen(null)} />}
                </div>
              );
            }}
          </QueryContent>
        )}
      </QueryContent>
    </div>
  );
};

export default FactoryOverviewModule;
