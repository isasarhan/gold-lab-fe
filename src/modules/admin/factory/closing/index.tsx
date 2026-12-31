"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClosingColumns } from "@/components/columns/closing-columns";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import { toNumber } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { sumGrams } from "@/lib/factory-gold";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import { closingsOptions, goldBalancesOptions, latestClosingsOptions, useAddClosing, useReverseClosing } from "@/queries/factory";
import { factoryRecordFilters } from "@/queries/filters";
import { queryRoots } from "@/queries/keys";
import { IClosing, IFactorySection, IGoldBalance } from "@/types/factory";
import { Karat } from "@/types/invoice";
import { DateTime, Grams, Holder, Ltr } from "../components/gold-text";
import ReverseRecordDialog from "../components/reverse-record-dialog";
import WithSetup from "../components/with-setup";
import { SECTION_ITSELF, toHolder, useReceivers } from "../components/worker-options";

const NOTHING = { weight: 0, count: 0 };

const ClosingModule: FC<{ canModify: boolean }> = ({ canModify }) => (
  <div className="space-y-6 pb-7">
    {canModify && (
      <WithSetup skeleton={<FormSkeleton cards={[2, 4]} />}>{({ sections }) => <ChooseHolder sections={sections} />}</WithSetup>
    )}
    <Closings canModify={canModify} />
  </div>
);

/** Whose gold is counted. Kept in the URL, so other pages can link to it. */
const ChooseHolder: FC<{ sections: IFactorySection[] }> = ({ sections }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const { searchParams, setFilters } = useUrlFilters();
  const balances = useQuery(goldBalancesOptions());
  const { data: latest = [] } = useQuery(latestClosingsOptions());

  const choices = sections.filter(({ kind }) => kind !== "external" && kind !== "loss");
  const section = choices.find(({ code }) => code === searchParams.get("section"));
  const receivers = useReceivers(section);
  const held = (balances.data ?? []).filter((row) => row.section === section?.code);
  // Those who hold gold here, even after leaving, and those who work here.
  const workers = new Map([
    ...held.map(({ employee }) => [employee?._id ?? SECTION_ITSELF, employee?.name ?? t("form.sectionItself")] as const),
    ...receivers.options.map(({ value, label }) => [value, label] as const),
  ]);
  const hasWorkers = section?.kind === "production";
  const worker = hasWorkers ? searchParams.get("worker") ?? "" : SECTION_ITSELF;
  const ready = section && (!hasWorkers || workers.has(worker));
  const rows = held.filter(({ employee }) => (employee?._id ?? SECTION_ITSELF) === worker);
  const last = latest.find((row) => row.section === section?.code && (row.employee ?? SECTION_ITSELF) === worker);

  const choose = (section: string, worker?: string) =>
    setFilters(new URLSearchParams({ section, ...(worker && { worker }) }));

  return (
    <Card className="gap-5 p-5">
      <p className="text-sm text-muted-foreground">{t("closing.hint")}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="closing-section">{t("closing.section")}</Label>
          <Select value={section?.code ?? ""} onValueChange={(code) => choose(code)}>
            <SelectTrigger id="closing-section" className="w-full"><SelectValue placeholder={t("form.chooseSection")} /></SelectTrigger>
            <SelectContent>
              {choices.map(({ code }) => <SelectItem key={code} value={code}>{name("sections", code)}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {hasWorkers && (
          <div className="space-y-2">
            <Label htmlFor="closing-worker">{t("fields.worker")}</Label>
            <Select value={workers.has(worker) ? worker : ""} onValueChange={(value) => choose(section.code, value)}>
              <SelectTrigger id="closing-worker" className="w-full"><SelectValue placeholder={t("form.chooseWorker")} /></SelectTrigger>
              <SelectContent>
                {[...workers].map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      {ready && (
        <QueryContent query={balances} skeleton={<FormSkeleton cards={[4]} />}>
          {() => (
            <>
              <p className="text-sm">
                {last ? <>{t("closing.last")} <DateTime value={last.date} /></> : t("closing.never")}
              </p>
              {/* Another holder, or another balance, starts with empty fields. */}
              <CountForm
                key={[section.code, worker, ...rows.map(({ karatGroup, weight, count }) => `${karatGroup}${weight}/${count}`)].join("|")}
                section={section}
                worker={worker}
                rows={rows}
              />
            </>
          )}
        </QueryContent>
      )}
    </Card>
  );
};

interface Typed {
  weight: string;
  count: string;
}

/** A whole number of milligrams, or undefined while it isn't one. */
const readWeight = (text: string) => {
  const value = toNumber(text) as number | undefined;
  return value !== undefined && value >= 0 && Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6 ? value : undefined;
};
const readCount = (text: string) => {
  const value = toNumber(text) as number | undefined;
  return value !== undefined && value >= 0 && Number.isInteger(value) ? value : undefined;
};

const CountForm: FC<{ section: IFactorySection; worker: string; rows: IGoldBalance[] }> = ({ section, worker, rows }) => {
  const t = useTranslations("factory");
  const getErrorMessage = useErrorMessage();
  const queryClient = useQueryClient();
  const { idFor, done } = useRequestId();
  const { mutateAsync: addClosing, isPending } = useAddClosing();
  const [found, setFound] = useState<Karat[]>([]);
  const [typed, setTyped] = useState<Partial<Record<Karat, Typed>>>({});
  const [reason, setReason] = useState("");

  const hasCount = section.countMode !== "none";
  const karats = [...rows.map(({ karatGroup }) => karatGroup), ...found];
  const lines = karats.map((karatGroup) => {
    const row = rows.find((balance) => balance.karatGroup === karatGroup) ?? NOTHING;
    const { weight = "", count = "" } = typed[karatGroup] ?? {};
    const needsCount = hasCount && (row.count > 0 || count !== "");
    const weighed = { weight: readWeight(weight), count: needsCount ? readCount(count) : 0 };
    return {
      karatGroup,
      expected: { weight: row.weight, count: row.count },
      weighed,
      loss: weighed.weight === undefined ? undefined : sumGrams([row.weight, -weighed.weight]),
      missing: weighed.count === undefined ? undefined : row.count - weighed.count,
    };
  });
  const complete = lines.length > 0 && lines.every(({ weighed }) => weighed.weight !== undefined && weighed.count !== undefined);
  const needsReason = lines.some(({ loss = 0, missing }) => loss < 0 || !!missing);

  const change = (karat: Karat, field: keyof Typed, value: string) =>
    setTyped((current) => ({ ...current, [karat]: { weight: "", count: "", ...current[karat], [field]: value } }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const content = {
      holder: toHolder(section.code, worker),
      lines: lines.map(({ karatGroup, expected, weighed }) => ({
        karatGroup, expected, weighed: { weight: weighed.weight!, count: weighed.count! },
      })),
      ...(reason.trim() && { reason: reason.trim() }),
    };
    try {
      const { no } = await addClosing({ ...content, requestId: idFor(content) });
      done();
      toast.success(t("closing.saved", { no }));
      setTyped({});
      setFound([]);
      setReason("");
    } catch (e) {
      toast.error(getErrorMessage(e));
      // It may be refused because the balance changed: show the new one.
      void queryClient.invalidateQueries({ queryKey: queryRoots.factory });
    }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      {lines.length === 0 && <p className="text-sm text-muted-foreground">{t("closing.empty")}</p>}
      {lines.map(({ karatGroup, expected, loss, missing }) => (
        <fieldset key={karatGroup} className="grid grid-cols-2 items-start gap-4 rounded-lg border bg-muted/30 p-4 lg:grid-cols-4">
          <legend className="px-1 text-sm font-semibold"><Ltr>{karatGroup}</Ltr></legend>
          <div className="text-sm">
            <p className="mb-2 font-medium">{t("closing.expected")}</p>
            <p className="font-semibold"><Grams value={expected.weight} /></p>
            {expected.count > 0 && <p className="text-xs text-muted-foreground">{t("form.holdsCount", { count: expected.count })}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor={`weight-${karatGroup}`}>{t("closing.weighedWeight")}</Label>
            <Input
              id={`weight-${karatGroup}`}
              value={typed[karatGroup]?.weight ?? ""}
              onChange={(e) => change(karatGroup, "weight", e.target.value)}
              placeholder="0.00"
              inputMode="decimal"
              dir="auto"
              autoComplete="off"
            />
          </div>
          {hasCount && (
            <div className="space-y-2">
              <Label htmlFor={`count-${karatGroup}`}>{t("closing.weighedCount")}</Label>
              <Input
                id={`count-${karatGroup}`}
                value={typed[karatGroup]?.count ?? ""}
                onChange={(e) => change(karatGroup, "count", e.target.value)}
                placeholder={expected.count ? "" : "0"}
                inputMode="numeric"
                dir="auto"
                autoComplete="off"
              />
            </div>
          )}
          <div className="text-sm" aria-live="polite">
            <p className="mb-2 font-medium">{(loss ?? 0) < 0 ? t("closing.gain") : t("closing.loss")}</p>
            <p className="font-semibold">{loss === undefined ? "-" : <Grams value={loss} />}</p>
            {!!missing && (
              <p className="text-xs text-destructive">
                {missing > 0 ? t("closing.missing", { count: missing }) : t("closing.extra", { count: -missing })}
              </p>
            )}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        {Object.values(Karat)
          .filter((karat) => !karats.includes(karat))
          .map((karat) => (
            <Button key={karat} type="button" variant="outline" size="sm" onClick={() => setFound((current) => [...current, karat])}>
              {t("closing.found", { karat: `\u2066${karat}\u2069` })}
            </Button>
          ))}
      </div>
      {lines.length > 0 && (
        <>
          <div className="space-y-2">
            <Label htmlFor="closing-reason">{t("closing.reason")}</Label>
            <Textarea
              id="closing-reason"
              value={reason}
              maxLength={500}
              onChange={(e) => setReason(e.target.value)}
              placeholder={needsReason ? t("closing.reasonNeeded") : t("form.optional")}
            />
          </div>
          <p className="text-xs text-muted-foreground">{t("closing.effect")}</p>
          <Button type="submit" loading={isPending} disabled={!complete || (needsReason && !reason.trim())} className="w-full sm:w-auto">
            {t("closing.save")}
          </Button>
        </>
      )}
    </form>
  );
};

const Closings: FC<{ canModify: boolean }> = ({ canModify }) => {
  const t = useTranslations("factory");
  const { searchParams } = useUrlFilters();
  const query = useQuery(closingsOptions(factoryRecordFilters(searchParams)));
  const { mutateAsync: reverse } = useReverseClosing();
  const [viewing, setViewing] = useState<IClosing | null>(null);
  const [reversing, setReversing] = useState<IClosing | null>(null);
  const columns = useMemo(() => createClosingColumns(setViewing), []);

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{t("closing.list")}</h2>
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} pagination />}>
        {({ data, page, pages, total }) => (
          <Table
            data={data}
            columns={columns}
            page={page}
            pages={pages}
            total={total}
            isUpdating={query.isPlaceholderData}
            onRowClick={setViewing}
          />
        )}
      </QueryContent>
      {viewing && (
        <RecordDetailsDialog
          title={t("closing.entry", { no: viewing.no })}
          fields={[
            ...(viewing.reversedAt ? [{ label: t("movements.reversed"), value: <DateTime value={viewing.reversedAt} /> }] : []),
            { label: t("fields.date"), value: <DateTime value={viewing.date} /> },
            { label: t("closing.holder"), value: <Holder holder={viewing} /> },
            ...viewing.lines.map(({ karatGroup, expected, weighed, loss, lossPure }) => ({
              label: karatGroup,
              value: (
                <span className="block space-y-0.5">
                  <Detail label={t("closing.expected")} weight={expected.weight} count={expected.count} />
                  <Detail label={t("closing.weighed")} weight={weighed.weight} count={weighed.count} />
                  <Detail label={t("closing.loss")} weight={loss} count={0} />
                  <Detail label={t("closing.lossPure")} weight={lossPure} count={0} />
                </span>
              ),
            })),
            { label: t("closing.reason"), value: viewing.reason },
            { label: t("fields.createdBy"), value: viewing.createdBy?.name },
          ]}
          actions={canModify && !viewing.reversedAt ? [{ label: t("movements.reverse"), onClick: () => setReversing(viewing) }] : []}
          onClose={() => setViewing(null)}
        />
      )}
      {reversing && (
        <ReverseRecordDialog
          id={reversing._id}
          title={t("closing.reverseTitle", { no: reversing.no })}
          description={t("closing.reverseText")}
          success={t("closing.reversed", { no: reversing.no })}
          reverse={reverse}
          onClose={() => setReversing(null)}
        />
      )}
    </section>
  );
};

const Detail: FC<{ label: string; weight: number; count: number }> = ({ label, weight, count }) => {
  const t = useTranslations("factory.form");
  return (
    <span className="block">
      <span className="font-normal text-muted-foreground">{label}: </span>
      <Grams value={weight} />
      {count > 0 && <span className="font-normal text-muted-foreground"> · {t("holdsCount", { count })}</span>}
    </span>
  );
};

export default ClosingModule;
