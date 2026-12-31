"use client";
import React, { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { appliedDateRange, DateRange, toDateRange, writeDateRange } from "@/components/common/date-range-filter";
import FilterForm from "@/components/common/filter-form";
import FormDate from "@/components/common/form/date";
import FormEmployeePicker from "@/components/common/form/employee-picker";
import FormSelect from "@/components/common/form/select";
import type { AppliedFilter } from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useFactoryName } from "@/lib/factory-names";
import { employeeOptions } from "@/queries/employees";
import { factoryLinesOptions, factorySectionsOptions } from "@/queries/factory";
import { goldMovementFilters } from "@/queries/filters";
import { Karat } from "@/types/invoice";

/** The dropdowns can't hold an empty value. */
const ALL = "all";

interface Filter extends DateRange {
  line: string;
  section: string;
  karatGroup: string;
  employee: string;
}

export const useAppliedMovementFilters = (): AppliedFilter[] => {
  const t = useTranslations("factory.fields");
  const tData = useTranslations("common.employeePicker");
  const name = useFactoryName();
  const { searchParams } = useUrlFilters();
  const { line, section, karatGroup, employee } = goldMovementFilters(searchParams);
  const { data: worker, isError } = useQuery({ ...employeeOptions(employee ?? ""), enabled: !!employee });

  return [
    ...appliedDateRange(searchParams),
    ...(line ? [{ label: `${t("line")}: ${name("lines", line)}`, keys: ["line"] }] : []),
    ...(section ? [{ label: name("sections", section), keys: ["section"] }] : []),
    ...(karatGroup ? [{ label: karatGroup, keys: ["karatGroup"] }] : []),
    ...(employee ? [{ label: worker?.name ?? (isError ? tData("unknown") : "…"), keys: ["employee"] }] : []),
  ];
};

const MovementsFilter: FC<{ onDone: () => void }> = ({ onDone }) => {
  const t = useTranslations("factory");
  const tErrors = useTranslations("errors.validation");
  const name = useFactoryName();
  const { searchParams, applyFilters } = useUrlFilters();
  const { data: lines = [] } = useQuery(factoryLinesOptions());
  const { data: sections = [] } = useQuery(factorySectionsOptions());
  const current = goldMovementFilters(searchParams);
  const { control, handleSubmit, setError } = useForm<Filter>({
    defaultValues: {
      line: current.line ?? ALL,
      section: current.section ?? ALL,
      karatGroup: current.karatGroup ?? ALL,
      employee: current.employee ?? "",
      ...toDateRange(searchParams),
    },
  });

  const onSubmit = ({ startDate, endDate, employee, ...choices }: Filter) => {
    const params = new URLSearchParams(Object.entries(choices).filter(([, value]) => value && value !== ALL));
    if (employee) params.set("employee", employee);
    const messages = { incomplete: tErrors("date"), order: t("movements.dateOrder") };
    if (!writeDateRange({ startDate, endDate }, params, (field, error) => setError(field, error), messages)) return;
    applyFilters(params);
    onDone();
  };

  const all = { value: ALL, label: t("movements.all") };
  return (
    <FilterForm onSubmit={handleSubmit(onSubmit)} onDone={onDone}>
      <FormSelect
        control={control}
        name="line"
        label={t("fields.line")}
        placeholder={t("fields.line")}
        options={[all, ...lines.map(({ code }) => ({ value: code, label: name("lines", code) }))]}
      />
      <FormSelect
        control={control}
        name="section"
        label={`${t("fields.from")} / ${t("fields.to")}`}
        placeholder={t("form.chooseSection")}
        options={[all, ...sections.map(({ code }) => ({ value: code, label: name("sections", code) }))]}
      />
      <FormEmployeePicker
        control={control}
        name="employee"
        label={t("fields.worker")}
        placeholder={t("movements.allWorkers")}
        clearText={t("movements.allWorkers")}
      />
      <FormSelect
        control={control}
        name="karatGroup"
        label={t("fields.karat")}
        placeholder={t("fields.karat")}
        options={[all, ...Object.values(Karat).map((karat) => ({ value: karat, label: karat }))]}
      />
      <FormDate control={control} name="startDate" label={t("movements.startDate")} placeholder={t("movements.startDate")} />
      <FormDate control={control} name="endDate" label={t("movements.endDate")} placeholder={t("movements.endDate")} />
    </FilterForm>
  );
};

export default MovementsFilter;
