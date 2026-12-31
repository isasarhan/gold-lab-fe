"use client";
import React, { FC, FormEventHandler, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useUrlFilters } from "@/hooks/use-url-filters";

export interface FilterFormProps {
  onSubmit: FormEventHandler<HTMLFormElement>;
  /** Closes the popup. */
  onDone: () => void;
  children: ReactNode;
}

/** The fields of a list's filter popup, with Clear and Apply. Clear keeps the search. */
const FilterForm: FC<FilterFormProps> = ({ onSubmit, onDone, children }) => {
  const t = useTranslations("common.table");
  const { applyFilters } = useUrlFilters();

  const handleClear = () => {
    applyFilters(new URLSearchParams());
    onDone();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {children}
      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={handleClear}>
          {t("clear")}
        </Button>
        <Button type="submit" className="flex-1">
          {t("apply")}
        </Button>
      </div>
    </form>
  );
};

export default FilterForm;
