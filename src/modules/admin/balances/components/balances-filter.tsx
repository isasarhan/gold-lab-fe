"use client";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import FilterForm from "@/components/common/filter-form";
import FormSelect from "@/components/common/form/select";
import type { AppliedFilter } from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { BalancessSort } from "@/types/balance";

const SORT_LABELS: Record<BalancessSort, string> = {
  [BalancessSort.HighestGold]: "Highest gold",
  [BalancessSort.HighestCash]: "Highest cash",
  [BalancessSort.LowestGold]: "Lowest gold",
  [BalancessSort.LowestCash]: "Lowest cash",
};

const readSort = (params: URLSearchParams) => {
  const sort = params.get("sort");
  return sort && sort in SORT_LABELS ? (sort as BalancessSort) : undefined;
};

export const appliedBalanceFilters = (params: URLSearchParams): AppliedFilter[] => {
  const sort = readSort(params);
  return sort ? [{ label: `Sort: ${SORT_LABELS[sort]}`, keys: ["sort"] }] : [];
};

const BalancesFilter: FC<{ onDone: () => void }> = ({ onDone }) => {
  const { searchParams, applyFilters } = useUrlFilters();
  const { control, handleSubmit } = useForm({
    // The API's own default.
    defaultValues: { sort: readSort(searchParams) ?? BalancessSort.HighestGold },
  });

  const onSubmit = ({ sort }: { sort: BalancessSort }) => {
    applyFilters(new URLSearchParams({ sort }));
    onDone();
  };

  return (
    <FilterForm onSubmit={handleSubmit(onSubmit)} onDone={onDone}>
      <FormSelect
        control={control}
        name="sort"
        label="Sort by"
        placeholder="Select order"
        options={Object.values(BalancessSort).map((sort) => ({ value: sort, label: SORT_LABELS[sort] }))}
      />
    </FilterForm>
  );
};

export default BalancesFilter;
