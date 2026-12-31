"use client";
import React, { useEffect, useState } from "react";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import { IPaginatedResponse } from "@/types/pagination";

/** What the picker needs to know about a record (a customer, an employee…). */
interface Entity {
  _id?: string;
  name: string;
  phone?: string | null;
}

export interface EntityPickerProps<E extends Entity> {
  id: string;
  /** The record's id. */
  value?: string;
  onChange: (id: string) => void;
  onPick?: (entity: E) => void;
  /** Adds a button with this text that empties the field, for optional fields. */
  clearText?: string;
  placeholder: string;
  invalid?: boolean;
  /** The matches for a search; an empty search gives the first records. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  searchOptions: (search: string) => UseQueryOptions<IPaginatedResponse<E>, Error, IPaginatedResponse<E>, any>;
  /** One record by id, to show the name of a value the form started with. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  detailOptions: (id: string) => UseQueryOptions<E, Error, E, any>;
  /** How many matches `searchOptions` returns at most. */
  pageSize: number;
  /** Where the picker's texts are in the "common" messages. */
  messages: "customerPicker" | "employeePicker";
}

/** Searches the API as you type, so every record can be found, however many there are. */
const EntityPicker = <E extends Entity>({
  id,
  value,
  onChange,
  onPick,
  clearText,
  placeholder,
  invalid,
  searchOptions,
  detailOptions,
  pageSize,
  messages,
}: EntityPickerProps<E>) => {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlighted, setHighlighted] = useState("");
  const [picked, setPicked] = useState<E | null>(null);

  const term = useDebouncedValue(search.trim());
  const { data, isError, isPlaceholderData, refetch } = useQuery(searchOptions(term));
  const entities = data?.data ?? [];
  const searching = isPlaceholderData || term !== search.trim();

  // cmdk only highlights the first item when it does the filtering itself; Enter picks the highlighted one.
  useEffect(() => {
    if (!searching) setHighlighted(data?.data[0]?._id ?? "");
  }, [data, searching, open]);

  // The form can start with a value (edit page, filters in the URL): look up the name.
  const known = [picked, ...entities].find((entity) => entity && entity._id === value);
  const { data: loaded, isError: lookupFailed } = useQuery({ ...detailOptions(value ?? ""), enabled: !!value && !known });
  const selected = value ? (known ?? loaded) : undefined;
  const label = !value ? placeholder : (selected?.name ?? t(lookupFailed ? `${messages}.unknown` : "data.loading"));

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch("");
  };

  const handleSelect = (entity: E) => {
    setPicked(entity);
    onChange(entity._id!);
    onPick?.(entity);
    handleOpenChange(false);
  };

  const handleClear = () => {
    setPicked(null);
    onChange("");
    handleOpenChange(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid}
          className="w-full justify-between"
        >
          <span className="truncate">{label}</span>
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start">
        {/* The API does the filtering. */}
        <Command
          shouldFilter={false}
          value={highlighted}
          onValueChange={setHighlighted}
          onKeyDown={(e) => {
            // The list still shows the previous search: Enter would pick the wrong one.
            if (e.key === "Enter" && searching) e.preventDefault();
          }}
        >
          <CommandInput value={search} onValueChange={setSearch} placeholder={t(`${messages}.search`)} />
          <CommandList aria-busy={searching} className={cn("transition-opacity", searching && "opacity-60")}>
            {entities.length > 0 ? (
              <CommandGroup>
                {entities.map((entity) => (
                  <CommandItem key={entity._id} value={entity._id} onSelect={() => handleSelect(entity)}>
                    <span className="truncate">{entity.name}</span>
                    {entity.phone && (
                      <span dir="ltr" className="shrink-0 text-xs text-muted-foreground">{entity.phone}</span>
                    )}
                    <Check className={cn("ms-auto", entity._id === value ? "opacity-100" : "opacity-0")} />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              <div role="status" className="py-6 text-center text-sm">
                {isError ? (
                  <>
                    <p>{t("data.optionsFailed")}</p>
                    <Button type="button" variant="link" size="sm" onClick={() => refetch()}>
                      {t("data.retry")}
                    </Button>
                  </>
                ) : data && !searching ? (
                  t(`${messages}.none`)
                ) : (
                  t("data.loading")
                )}
              </div>
            )}
          </CommandList>
          {entities.length === pageSize && (
            <p className="border-t px-3 py-2 text-xs text-muted-foreground">{t(`${messages}.more`)}</p>
          )}
          {clearText && value && (
            <Button type="button" variant="ghost" className="rounded-none border-t" onClick={handleClear}>
              {clearText}
            </Button>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default EntityPicker;
