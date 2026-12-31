"use client";
import React, { FC, ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Coins, Recycle, Scale, TrendingDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { holderLossColumns, sectionLossColumns } from "@/components/columns/loss-columns";
import { DateRange, toDateRange, writeDateRange } from "@/components/common/date-range-filter";
import FormDate from "@/components/common/form/date";
import QueryContent from "@/components/common/query-content";
import CardsSkeleton from "@/components/common/skeletons/cards-skeleton";
import SummaryCard from "@/components/common/summary-card";
import Table from "@/components/common/table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatExactGrams } from "@/lib/currency";
import { useFactoryName } from "@/lib/factory-names";
import { cn } from "@/lib/utils";
import { factoryLinesOptions, lossReportOptions } from "@/queries/factory";
import { lossFilters } from "@/queries/filters";
import { ILossReport } from "@/types/factory";
import { TOTALS_LAYOUT } from "../overview/skeleton";
import RecoveryDialog from "./recovery-dialog";

const LossesModule: FC<{ canModify: boolean }> = ({ canModify }) => {
  const t = useTranslations("factory");
  const { searchParams } = useUrlFilters();
  const query = useQuery(lossReportOptions(lossFilters(searchParams)));
  const [recovering, setRecovering] = useState(false);

  return (
    <div className="space-y-5 pb-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LineButtons />
        {canModify && (
          <Button type="button" variant="outline" onClick={() => setRecovering(true)}>
            <Recycle /> {t("losses.addRecovery")}
          </Button>
        )}
      </div>
      {/* Back and "All time" change the URL: the fields start again from it. */}
      <Period key={`${searchParams.get("startDate")}|${searchParams.get("endDate")}`} />
      <QueryContent query={query} skeleton={<CardsSkeleton cards={4} className={TOTALS_LAYOUT} cardClassName="h-32.5" />}>
        {(report) => (
          <div className={cn("space-y-5 transition-opacity", query.isPlaceholderData && "opacity-60")}>
            <Totals total={report.total} />
            <Part title={t("losses.bySection")} hint={t("losses.sectionHint")}>
              <Table data={report.sections} columns={sectionLossColumns} />
            </Part>
            <Part title={t("losses.byWorker")}>
              <Table data={report.holders} columns={holderLossColumns} />
            </Part>
          </div>
        )}
      </QueryContent>
      {recovering && <RecoveryDialog onClose={() => setRecovering(false)} />}
    </div>
  );
};

const LineButtons: FC = () => {
  const t = useTranslations("factory.overview");
  const name = useFactoryName();
  const { data: lines = [] } = useQuery(factoryLinesOptions());
  const { searchParams, setFilter, removeFilters } = useUrlFilters();
  const line = searchParams.get("line");
  return (
    <div className="flex flex-wrap gap-2">
      {[null, ...lines.map(({ code }) => code)].map((code) => (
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
  );
};

const Period: FC = () => {
  const t = useTranslations("factory");
  const tErrors = useTranslations("errors.validation");
  const { searchParams, setFilters, removeFilters } = useUrlFilters();
  const { control, handleSubmit, setError } = useForm<DateRange>({ defaultValues: toDateRange(searchParams) });
  const hasPeriod = searchParams.has("startDate");

  const onSubmit = ({ startDate, endDate }: DateRange) => {
    if (!startDate) return setError("startDate", { message: tErrors("date") });
    const params = new URLSearchParams(searchParams.toString());
    const messages = { incomplete: tErrors("date"), order: t("movements.dateOrder") };
    if (writeDateRange({ startDate, endDate }, params, (field, error) => setError(field, error), messages)) setFilters(params);
  };

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormDate control={control} name="startDate" label={t("movements.startDate")} placeholder={t("movements.startDate")} />
        <FormDate control={control} name="endDate" label={t("movements.endDate")} placeholder={t("movements.endDate")} />
        <div className="flex gap-2 sm:mt-7.75">
          <Button type="submit">{t("losses.show")}</Button>
          {hasPeriod && (
            <Button type="button" variant="ghost" onClick={() => removeFilters(["startDate", "endDate"])}>{t("losses.allTime")}</Button>
          )}
        </div>
      </form>
    </Card>
  );
};

const Totals: FC<{ total: ILossReport["total"] }> = ({ total }) => {
  const t = useTranslations("factory.losses");
  const cards = [
    { title: t("loss"), description: t("lossHint"), value: total.loss.weight, icon: <Scale /> },
    { title: t("lossPure"), description: t("lossPureHint"), value: total.loss.pure, icon: <TrendingDown /> },
    { title: t("recovered"), description: t("recoveredHint"), value: total.recovered.pure, icon: <Recycle /> },
    { title: t("net"), description: t("netHint"), value: total.net, icon: <Coins /> },
  ];
  return (
    <div className={TOTALS_LAYOUT}>
      {cards.map(({ value, ...card }) => <SummaryCard key={card.title} {...card} value={formatExactGrams(value)} tone="gold" />)}
    </div>
  );
};

const Part: FC<{ title: string; hint?: string; children: ReactNode }> = ({ title, hint, children }) => (
  <section className="space-y-3">
    <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
    {children}
  </section>
);

export default LossesModule;
