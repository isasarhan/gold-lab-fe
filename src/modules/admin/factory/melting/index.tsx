"use client";
import React, { FC, ReactNode, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { isSameDay, set } from "date-fns";
import { Plus, TriangleAlert, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { createMeltColumns } from "@/components/columns/melt-columns";
import FormDate from "@/components/common/form/date";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import { NONE, toNumber } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatExactGrams, formatKarat } from "@/lib/currency";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import { goldBalancesOptions, meltsOptions, useAddMelt, useReverseMelt } from "@/queries/factory";
import { factoryRecordFilters } from "@/queries/filters";
import { COUNTED_FORMS, IGoldBalance, IMelt, ISaveMelt } from "@/types/factory";
import { DateTime, Grams, Holder, Ltr } from "../components/gold-text";
import ReverseRecordDialog from "../components/reverse-record-dialog";
import WithSetup, { FactorySetup } from "../components/with-setup";
import { toHolder, useReceivers } from "../components/worker-options";
import { KARAT_TOLERANCE, meltTotals } from "./totals";
import { createMeltSchema, emptyInput, meltDefaults, MeltValues } from "./validation";

const MELTING = "melting";
const GRID = "grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4";

const sourceKey = ({ section, employee, karatGroup }: IGoldBalance) => [section, employee?._id ?? "", karatGroup].join("|");
/** What was typed so far; nothing or half a number is 0. */
const typed = (value: unknown) => Number(toNumber(value) ?? 0) || 0;

const MeltingModule: FC<{ canModify: boolean }> = ({ canModify }) => (
  <div className="space-y-6 pb-7">
    {canModify && <WithSetup skeleton={<FormSkeleton cards={[3, 4, 6]} />}>{(setup) => <MeltForm {...setup} />}</WithSetup>}
    <Melts canModify={canModify} />
  </div>
);

const MeltForm: FC<FactorySetup> = ({ lines, sections, settings }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const getErrorMessage = useErrorMessage();
  const { idFor, done } = useRequestId();
  const { mutateAsync: addMelt, isPending } = useAddMelt();
  const { data: balances = [], isPending: balancesPending } = useQuery(goldBalancesOptions());
  const melters = useReceivers(sections.find(({ code }) => code === MELTING));

  const form = useForm({ resolver: zodResolver(createMeltSchema()), defaultValues: meltDefaults() });
  const { control, handleSubmit, setValue, reset, setError } = form;
  const inputs = useFieldArray({ control, name: "inputs" });
  const values = form.watch();

  const sources = balances.filter(({ section, weight }) => (section === "vault" || section === MELTING) && weight > 0);
  const rowOf = (source: string) => sources.find((row) => sourceKey(row) === source);
  const sourceOptions = sources.map((row) => ({
    value: sourceKey(row),
    label: [name("sections", row.section), row.employee?.name, row.karatGroup, `\u2066${formatExactGrams(row.weight)}\u2069`]
      .filter(Boolean)
      .join(" · "),
  }));

  const usualKarat = settings.karatRanges.find(({ group }) => group === values.karatGroup)?.defaultKarat ?? 0;
  const totals = meltTotals({
    inputs: values.inputs.map(({ source, weight }) => ({ row: rowOf(source), weight: typed(weight) })),
    alloy: typed(values.alloy),
    output: { weight: typed(values.weight), karat: typed(values.karat) || usualKarat },
  });
  const outputKarat = typed(values.karat) || usualKarat;
  const hasOutput = typed(values.weight) > 0;
  const karatIsOff = totals.weightIn > 0 && Math.abs(totals.expectedKarat - outputKarat) > KARAT_TOLERANCE;
  const colors = new Set(values.inputs.map(({ color }) => color).filter((color) => color !== NONE));
  const needsReason = hasOutput && totals.weightIn > 0 && totals.isGain;

  const colorOptions = [
    { value: NONE, label: t("form.noColor") },
    ...settings.colors.map((code) => ({ value: code, label: name("colors", code) })),
  ];

  const onSubmit = async ({ date, melter, ...values }: MeltValues) => {
    if (needsReason && !values.note.trim()) return setError("note", { message: t("melting.reasonNeeded") }, { shouldFocus: true });
    const now = new Date();
    const content: Omit<ISaveMelt, "requestId"> = {
      line: values.line,
      ...toHolderEmployee(melter),
      ...(!isSameDay(date, now) && { date: set(date, { hours: now.getHours(), minutes: now.getMinutes() }).toISOString() }),
      inputs: values.inputs.map(({ source, weight, count, form, color }) => {
        const [section, employee, karatGroup] = source.split("|");
        return {
          from: toHolder(section, employee),
          karatGroup: karatGroup as IGoldBalance["karatGroup"],
          weight,
          form,
          ...(COUNTED_FORMS.includes(form) && count && { count }),
          ...(color !== NONE && { color }),
        };
      }),
      alloy: values.alloy ?? 0,
      output: {
        to: values.to === MELTING ? toHolder(MELTING, melter) : { section: values.to },
        karatGroup: values.karatGroup,
        weight: values.weight,
        ...(values.karat && { karat: values.karat }),
        ...(values.color !== NONE && { color: values.color }),
      },
      ...(values.batchNo.trim() && { batchNo: values.batchNo.trim() }),
      ...(values.note.trim() && { note: values.note.trim() }),
    };
    try {
      const { no } = await addMelt({ ...content, requestId: idFor(content) });
      done();
      toast.success(t("melting.saved", { no }));
      reset({ ...meltDefaults(), line: values.line, date, melter, karatGroup: values.karatGroup });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Card className="p-5">
        <div className={GRID}>
          <FormSelect
            control={control}
            name="line"
            label={t("fields.line")}
            placeholder={t("fields.line")}
            options={lines.map(({ code }) => ({ value: code, label: name("lines", code) }))}
          />
          <FormDate control={control} name="date" label={t("fields.date")} placeholder={t("fields.date")} />
          <FormSelect
            control={control}
            name="melter"
            label={t("melting.melter")}
            placeholder={t("form.chooseWorker")}
            options={melters.options}
          />
          <FormInput control={control} name="batchNo" label={t("fields.batchNo")} placeholder={t("form.optional")} />
        </div>
      </Card>

      <Card className="gap-4 p-5">
        <h2 className="font-semibold">{t("melting.in")}</h2>
        {!balancesPending && !sources.length && <p className="text-sm text-muted-foreground">{t("melting.noGold")}</p>}
        <ul className="space-y-4">
          {inputs.fields.map(({ id }, index) => {
            const { source, form: inputForm } = values.inputs[index] ?? emptyInput();
            const row = rowOf(source);
            return (
              <li key={id} className="flex items-start gap-2 border-b pb-4 last:border-0 last:pb-0">
                <div className={`${GRID} flex-1`}>
                  <FormSelect
                    control={control}
                    name={`inputs.${index}.source`}
                    label={t("melting.source")}
                    placeholder={t("melting.chooseSource")}
                    options={sourceOptions}
                  />
                  <div className="space-y-1.5">
                    <FormInput
                      control={control}
                      name={`inputs.${index}.weight`}
                      label={t("fields.weight")}
                      placeholder="0.00"
                      inputMode="decimal"
                      dir="auto"
                    />
                    {row && (
                      <p className="text-xs text-muted-foreground">
                        {t("overview.groupHint", { karat: formatKarat(row.karat) })}{" "}
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          className="h-auto p-0 text-xs"
                          onClick={() => setValue(`inputs.${index}.weight`, row.weight, { shouldValidate: true })}
                        >
                          {t("form.useAll")}
                        </Button>
                      </p>
                    )}
                  </div>
                  <FormSelect
                    control={control}
                    name={`inputs.${index}.form`}
                    label={t("fields.form")}
                    placeholder={t("fields.form")}
                    options={settings.forms
                      // Gold that is already in melting has no count.
                      .filter((code) => !COUNTED_FORMS.includes(code) || row?.section !== MELTING)
                      .map((code) => ({ value: code, label: name("forms", code) }))}
                  />
                  {COUNTED_FORMS.includes(inputForm) && (
                    <FormInput
                      control={control}
                      name={`inputs.${index}.count`}
                      label={t("fields.count")}
                      placeholder="0"
                      inputMode="numeric"
                      dir="auto"
                    />
                  )}
                  <FormSelect
                    control={control}
                    name={`inputs.${index}.color`}
                    label={t("fields.color")}
                    placeholder={t("fields.color")}
                    options={colorOptions}
                  />
                </div>
                {inputs.fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-7.75"
                    aria-label={t("opening.remove")}
                    onClick={() => inputs.remove(index)}
                  >
                    <X />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        <div className={GRID}>
          <Button type="button" variant="outline" className="sm:mt-7.75" onClick={() => inputs.append(emptyInput())}>
            <Plus /> {t("melting.addInput")}
          </Button>
          <FormInput control={control} name="alloy" label={t("melting.alloy")} placeholder="0.00" inputMode="decimal" dir="auto" />
        </div>
      </Card>

      <Card className="gap-4 p-5">
        <h2 className="font-semibold">{t("melting.out")}</h2>
        <div className={GRID}>
          <FormSelect
            control={control}
            name="to"
            label={t("fields.to")}
            placeholder={t("form.chooseSection")}
            options={["vault", MELTING].map((code) => ({ value: code, label: name("sections", code) }))}
          />
          <FormSelect
            control={control}
            name="karatGroup"
            label={t("fields.karat")}
            placeholder={t("fields.karat")}
            options={settings.karatRanges.map(({ group }) => ({ value: group, label: group }))}
          />
          <FormInput
            control={control}
            name="karat"
            label={t("fields.exactKarat")}
            placeholder={t("form.exactKaratHint", { karat: `${usualKarat}` })}
            inputMode="decimal"
            dir="auto"
          />
          <FormInput control={control} name="weight" label={t("fields.weight")} placeholder="0.00" inputMode="decimal" dir="auto" />
          <FormSelect control={control} name="color" label={t("fields.color")} placeholder={t("fields.color")} options={colorOptions} />
          <FormInput
            control={control}
            name="note"
            label={t("fields.note")}
            placeholder={needsReason ? t("melting.reasonNeeded") : t("form.optional")}
          />
        </div>

        <dl aria-live="polite" className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4 text-sm lg:grid-cols-4">
          <Result label={t("melting.weightIn")}><Grams value={totals.weightIn} /></Result>
          <Result label={t("melting.expectedKarat")}>
            <Ltr>{totals.weightIn ? formatKarat(totals.expectedKarat) : "-"}</Ltr>
          </Result>
          <Result label={t("closing.loss")}>{hasOutput ? <Grams value={totals.loss} /> : "-"}</Result>
          <Result label={t("closing.lossPure")}>{hasOutput ? <Grams value={totals.lossPure} /> : "-"}</Result>
        </dl>
        {karatIsOff && (
          <Warning>
            {t("melting.karatOff", { expected: `\u2066${formatKarat(totals.expectedKarat)}\u2069`, chosen: `\u2066${formatKarat(outputKarat)}\u2069` })}
          </Warning>
        )}
        {colors.size > 1 && (
          <Warning>{t("melting.mixedColors", { colors: [...colors].map((color) => name("colors", color)).join(", ") })}</Warning>
        )}
        {needsReason && <Warning>{t("melting.gain")}</Warning>}
        <Button type="submit" loading={isPending} className="w-full sm:w-auto sm:self-start">{t("melting.save")}</Button>
      </Card>
    </form>
  );
};

const toHolderEmployee = (melter: string) => {
  const { employee } = toHolder(MELTING, melter);
  return employee ? { employee } : {};
};

const Result: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-base font-semibold">{children}</dd>
  </div>
);

const Warning: FC<{ children: ReactNode }> = ({ children }) => (
  <p role="status" className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
    <span>{children}</span>
  </p>
);

const Melts: FC<{ canModify: boolean }> = ({ canModify }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const { searchParams } = useUrlFilters();
  const query = useQuery(meltsOptions(factoryRecordFilters(searchParams)));
  const { mutateAsync: reverse } = useReverseMelt();
  const [viewing, setViewing] = useState<IMelt | null>(null);
  const [reversing, setReversing] = useState<IMelt | null>(null);
  const columns = useMemo(() => createMeltColumns(setViewing), []);
  const labels = (...parts: (string | null | false | undefined)[]) => parts.filter(Boolean).join(" · ");

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{t("melting.list")}</h2>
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
          title={t("melting.entry", { no: viewing.no })}
          fields={[
            ...(viewing.reversedAt ? [{ label: t("movements.reversed"), value: <DateTime value={viewing.reversedAt} /> }] : []),
            { label: t("fields.date"), value: <DateTime value={viewing.date} /> },
            { label: t("fields.line"), value: name("lines", viewing.line) },
            { label: t("melting.melter"), value: viewing.employee?.name },
            {
              label: t("melting.in"),
              value: (
                <ul>
                  {viewing.inputs.map(({ section, karatGroup, karat, weight, form, color }, index) => (
                    <li key={index}>
                      <Grams value={weight} /> <Ltr>{`${karatGroup} (${formatKarat(karat)})`}</Ltr>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {labels(name("sections", section), name("forms", form), color && name("colors", color))}
                      </span>
                    </li>
                  ))}
                </ul>
              ),
            },
            { label: t("melting.alloy"), value: <Grams value={viewing.alloy} /> },
            { label: t("melting.expectedKarat"), value: <Ltr>{formatKarat(viewing.expectedKarat)}</Ltr> },
            {
              label: t("melting.out"),
              value: (
                <>
                  <Grams value={viewing.output.weight} /> <Ltr>{`${viewing.output.karatGroup} (${formatKarat(viewing.output.karat)})`}</Ltr>
                </>
              ),
            },
            { label: t("fields.to"), value: <Holder holder={viewing.output} /> },
            { label: t("fields.color"), value: viewing.output.color && name("colors", viewing.output.color) },
            { label: t("closing.loss"), value: <Grams value={viewing.loss} /> },
            { label: t("closing.lossPure"), value: <Grams value={viewing.lossPure} /> },
            { label: t("fields.batchNo"), value: viewing.batchNo },
            { label: t("fields.note"), value: viewing.note },
            { label: t("fields.createdBy"), value: viewing.createdBy?.name },
          ]}
          actions={canModify && !viewing.reversedAt ? [{ label: t("movements.reverse"), onClick: () => setReversing(viewing) }] : []}
          onClose={() => setViewing(null)}
        />
      )}
      {reversing && (
        <ReverseRecordDialog
          id={reversing._id}
          title={t("melting.reverseTitle", { no: reversing.no })}
          description={t("melting.reverseText")}
          success={t("melting.reversed", { no: reversing.no })}
          reverse={reverse}
          onClose={() => setReversing(null)}
        />
      )}
    </section>
  );
};

export default MeltingModule;
