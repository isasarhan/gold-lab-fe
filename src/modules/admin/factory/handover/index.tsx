"use client";
import React, { FC, useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { endOfDay, format, isSameDay, isValid, set, startOfDay } from "date-fns";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createGoldMovementColumns } from "@/components/columns/gold-movement-columns";
import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import GoldFields from "@/components/form/GoldForm/fields";
import { EMPTY, NONE, toSaveGold } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import {
  factoryLinesOptions, factorySectionsOptions, factorySettingsOptions, goldBalancesOptions, goldMovementsOptions, useAddGoldMovement,
} from "@/queries/factory";
import { COUNTED_FORMS, IFactoryLine, IFactorySection, IFactorySettings, IGoldBalance, IGoldMovement } from "@/types/factory";
import { Grams } from "../components/gold-text";
import MovementDialogs from "../components/movement-dialogs";
import { SECTION_ITSELF, toHolder, useReceivers } from "../components/worker-options";
import { createHandoverSchema, handoverDefaults, HandoverValues } from "./validation";

/** Everything the form needs, once it's all loaded. */
const HandoverModule: FC = () => {
  const lines = useQuery(factoryLinesOptions());
  const sections = useQuery(factorySectionsOptions());
  const settings = useQuery(factorySettingsOptions());
  const skeleton = <FormSkeleton cards={[9]} />;

  return (
    <QueryContent query={lines} skeleton={skeleton}>
      {(lines) => (
        <QueryContent query={sections} skeleton={skeleton}>
          {(sections) => (
            <QueryContent query={settings} skeleton={skeleton}>
              {(settings) => <Handover lines={lines} sections={sections} settings={settings} />}
            </QueryContent>
          )}
        </QueryContent>
      )}
    </QueryContent>
  );
};

interface HandoverProps {
  lines: IFactoryLine[];
  sections: IFactorySection[];
  settings: IFactorySettings;
}

/** The sections one line can hand gold between. Laser and Gourmet work isn't recorded as handovers. */
const sectionsOfLine = (line: IFactoryLine | undefined, sections: IFactorySection[]) =>
  sections.filter(
    ({ lines, kind }) => !!line && lines.includes(line.code) && kind !== "loss" && (line.mode === "handover" || kind !== "production"),
  );

const Handover: FC<HandoverProps> = ({ lines, sections, settings }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const getErrorMessage = useErrorMessage();
  const queryClient = useQueryClient();
  const { idFor, done } = useRequestId();
  const { mutateAsync: addMovement, isPending } = useAddGoldMovement();
  const { data: balances = [], isPending: balancesPending } = useQuery(goldBalancesOptions());

  const form = useForm({ resolver: zodResolver(createHandoverSchema()), defaultValues: handoverDefaults() });
  const { control, setValue, getValues, handleSubmit, setFocus } = form;
  const [lineCode, fromCode, toCode, karatGroup, fromWorker, toWorker, goldForm, date] = form.watch([
    "line", "from", "to", "karatGroup", "fromWorker", "toWorker", "form", "date",
  ]);

  const line = lines.find(({ code }) => code === lineCode);
  const usable = sectionsOfLine(line, sections);
  const destinationsOf = (section: IFactorySection) => usable.filter(({ code }) => section.routesTo.includes(code));
  const givers = usable.filter((section) => destinationsOf(section).length > 0);
  const from = givers.find(({ code }) => code === fromCode);
  const destinations = from ? destinationsOf(from) : [];
  const to = destinations.find(({ code }) => code === toCode);
  const fromOutside = from?.kind === "external";

  // Only those who hold this gold can give it, even if they don't work in the section any more.
  const held = balances.filter((row) => row.section === fromCode && row.karatGroup === karatGroup);
  const giverOptions =
    from?.kind === "production"
      ? held.map(({ employee }) => ({ value: employee?._id ?? SECTION_ITSELF, label: employee?.name ?? t("form.sectionItself") }))
      : [];
  const giver = held.find(({ employee }) => (employee?._id ?? SECTION_ITSELF) === (fromWorker || SECTION_ITSELF));
  const receivers = useReceivers(to);

  // A choice that no longer fits the ones before it is cleared, or replaced when only one is left.
  useKeepValid(fromCode, givers.map(({ code }) => code), (value) => setValue("from", value));
  useKeepValid(toCode, destinations.map(({ code }) => code), (value) => setValue("to", value));
  useKeepValid(fromWorker, giverOptions.map(({ value }) => value), (value) => setValue("fromWorker", value), balancesPending);
  useKeepValid(toWorker, receivers.options.map(({ value }) => value), (value) => setValue("toWorker", value), receivers.isPending);
  const canCount = from?.countMode !== "none";
  useEffect(() => {
    if (!canCount && COUNTED_FORMS.includes(goldForm)) setValue("form", "metal");
  }, [canCount, goldForm, setValue]);

  const missing = (field: "fromWorker" | "toWorker") =>
    form.setError(field, { message: t("form.chooseWorker") }, { shouldFocus: false });

  const onSubmit = async (values: HandoverValues) => {
    if (from?.kind === "production" && !values.fromWorker) return missing("fromWorker");
    if (to?.kind === "production" && !values.toWorker) return missing("toWorker");

    const now = new Date();
    const content = {
      ...toSaveGold(values, { withKarat: fromOutside }),
      from: toHolder(values.from, values.fromWorker),
      to: toHolder(values.to, values.toWorker),
    };
    // Another day keeps the time of entry, so its entries stay in the order they were typed.
    const date = isSameDay(values.date, now)
      ? undefined
      : set(values.date, { hours: now.getHours(), minutes: now.getMinutes(), seconds: now.getSeconds() }).toISOString();
    try {
      const saved = await addMovement({ ...content, date, requestId: idFor([content, startOfDay(values.date)]) });
      done();
      toast.success(t("handover.saved", { no: saved.no }));
      // Ready for the next one: the places and labels are often the same.
      for (const field of ["weight", "count", "karat"] as const) setValue(field, EMPTY);
      setValue("note", "");
      setFocus("weight");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  /** Continues a batch: takes its labels from its last entry. */
  const fillFromBatch = async () => {
    const batchNo = getValues("batchNo").trim();
    if (!batchNo) return;
    try {
      const { data } = await queryClient.fetchQuery(goldMovementsOptions({ batchNo, pageSize: 1 }));
      const last = data[0];
      if (!last || getValues("batchNo").trim() !== batchNo) return;
      setValue("karatGroup", last.karatGroup);
      setValue("color", last.color ?? NONE);
      if (canCount || !COUNTED_FORMS.includes(last.form)) setValue("form", last.form);
      if (last.count && !getValues("count")) setValue("count", last.count);
      toast.info(t("handover.batchFilled", { batch: batchNo }));
    } catch {
      // Only a shortcut: the fields can still be filled in by hand.
    }
  };

  const day = date instanceof Date && isValid(date) ? date : new Date();

  return (
    <div className="space-y-6 pb-7">
      <Card className="p-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <FormSelect
              control={control}
              name="line"
              label={t("fields.line")}
              placeholder={t("fields.line")}
              options={lines.map(({ code }) => ({ value: code, label: name("lines", code) }))}
            />
            <FormDate control={control} name="date" label={t("fields.date")} placeholder={t("fields.date")} />
          </div>
          {line && line.mode !== "handover" && <p className="text-sm text-muted-foreground">{t("handover.jobLines")}</p>}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Side
              title={t("fields.from")}
              note={
                from?.kind === "production" && !balancesPending && giverOptions.length === 0
                  ? t("form.nobodyHolds", { section: name("sections", from.code), karat: karatGroup })
                  : undefined
              }
            >
              <FormSelect
                control={control}
                name="from"
                label={t("fields.from")}
                placeholder={t("form.chooseSection")}
                options={givers.map(({ code }) => ({ value: code, label: name("sections", code) }))}
              />
              {giverOptions.length > 0 && (
                <FormSelect
                  control={control}
                  name="fromWorker"
                  label={t("fields.worker")}
                  placeholder={t("form.chooseWorker")}
                  options={giverOptions}
                />
              )}
            </Side>
            <Side
              title={t("fields.to")}
              note={
                to?.needsWorker && !receivers.isPending && receivers.options.length === 0
                  ? t("form.noWorkers", { section: name("sections", to.code) })
                  : undefined
              }
            >
              <FormSelect
                control={control}
                name="to"
                label={t("fields.to")}
                placeholder={t("form.chooseSection")}
                options={destinations.map(({ code }) => ({ value: code, label: name("sections", code) }))}
              />
              {receivers.options.length > 0 && (
                <FormSelect
                  control={control}
                  name="toWorker"
                  label={t("fields.worker")}
                  placeholder={t("form.chooseWorker")}
                  options={receivers.options}
                />
              )}
            </Side>
          </div>
          <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <GoldFields
              control={control}
              settings={settings}
              withKarat={fromOutside}
              canCount={canCount}
              onBatchBlur={fillFromBatch}
              weightHint={
                !fromOutside && !balancesPending && (from?.kind !== "production" || fromWorker) ? (
                  <Holds row={giver} onUseAll={(weight) => setValue("weight", weight, { shouldValidate: true })} />
                ) : undefined
              }
            />
          </div>
          <Button type="submit" loading={isPending} className="w-full sm:w-auto">
            {t("handover.save")}
          </Button>
        </form>
      </Card>
      <DayEntries day={day} />
    </div>
  );
};

/** Replaces a value that isn't one of the choices: by the only one, or by nothing. */
const useKeepValid = (value: string, choices: string[], change: (value: string) => void, loading = false) => {
  const next = loading || (value && choices.includes(value)) ? value : choices.length === 1 ? choices[0] : "";
  useEffect(() => {
    if (next !== value) change(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, value]);
};

const Side: FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
  <section aria-label={title} className="space-y-3 rounded-lg border bg-muted/30 p-4">
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">{children}</div>
    {note && <p className="text-sm text-muted-foreground">{note}</p>}
  </section>
);

const Holds: FC<{ row?: IGoldBalance; onUseAll: (weight: number) => void }> = ({ row, onUseAll }) => {
  const t = useTranslations("factory.form");
  const weight = row?.weight ?? 0;
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      <span>
        {t("holds")} <Grams value={weight} />
      </span>
      {!!row?.count && <span>· {t("holdsCount", { count: row.count })}</span>}
      {weight > 0 && (
        <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => onUseAll(weight)}>
          {t("useAll")}
        </Button>
      )}
    </p>
  );
};

/** The entries of the day in the form, like the paper sheet of that day. */
const DayEntries: FC<{ day: Date }> = ({ day }) => {
  const t = useTranslations("factory.handover");
  const [viewing, setViewing] = useState<IGoldMovement | null>(null);
  const columns = useMemo(() => createGoldMovementColumns(setViewing), []);
  const query = useQuery(
    goldMovementsOptions({ startDate: startOfDay(day).toISOString(), endDate: endOfDay(day).toISOString(), pageSize: 100 }),
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("entriesOn", { date: `\u2066${format(day, "dd/MM/yyyy")}\u2069` })}</h2>
        <Button asChild variant="link" className="px-0">
          <Link href="/admin/factory/movements">{t("allHistory")}</Link>
        </Button>
      </div>
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} rows={4} />}>
        {({ data }) => <Table data={data} columns={columns} isUpdating={query.isPlaceholderData} onRowClick={setViewing} />}
      </QueryContent>
      <MovementDialogs movement={viewing} canModify onClose={() => setViewing(null)} />
    </section>
  );
};

export default HandoverModule;
