"use client";
import React, { FC, ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ListFilter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useUrlFilters } from "@/hooks/use-url-filters";
import type enCommon from "../../../messages/en/common.json";

const SEARCH_DELAY = 300;

/** A filter that is on, shown as a label above the table. */
export interface AppliedFilter {
  label: string;
  /** What to remove from the URL to turn it off. Omit for a default, which can't be removed. */
  keys?: string[];
}

export interface TableToolbarProps {
  /** The search box's text, in the "common.table.search" messages. */
  search: keyof (typeof enCommon)["table"]["search"];
  applied?: AppliedFilter[];
  /** The form in the filter popup; call `close` once it's applied. Without it there's no filter icon. */
  filterForm?: (close: () => void) => ReactNode;
}

const noSubscription = () => () => {};

/** Labels depend on today and on the time zone, which the server doesn't know. */
const useIsBrowser = () => useSyncExternalStore(noSubscription, () => true, () => false);

/** Keeps the typed text here and puts it in the URL once typing stops. */
const SearchBox: FC<{ placeholder: string; clearLabel: string }> = ({ placeholder, clearLabel }) => {
  const { searchParams, setSearch } = useUrlFilters();
  const urlQuery = searchParams.get("query") ?? "";
  const [text, setText] = useState(urlQuery);
  const written = useRef(urlQuery);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the URL when something else changes it (Back, "Clear all"), but not our own writes.
  useEffect(() => {
    if (urlQuery === written.current) return;
    written.current = urlQuery;
    setText(urlQuery);
  }, [urlQuery]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const write = (value: string) => {
    clearTimeout(timer.current);
    const query = value.trim();
    if (query === written.current) return;
    written.current = query;
    setSearch(query);
  };

  return (
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        // Our own ✕ below: not every browser has one.
        className="bg-card px-10 [&::-webkit-search-cancel-button]:hidden"
        placeholder={placeholder}
        aria-label={placeholder}
        value={text}
        onChange={(e) => {
          const { value } = e.target;
          setText(value);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => write(value), SEARCH_DELAY);
        }}
        // Don't lose the last letters when going straight to the filters or a page number.
        onBlur={() => write(text)}
        onKeyDown={(e) => e.key === "Enter" && write(text)}
      />
      {text && (
        <button
          type="button"
          className="absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label={clearLabel}
          onClick={() => {
            setText("");
            write("");
          }}
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
};

/** Search, filters and the applied filters of a list. Keep it outside `QueryContent`, so typing isn't interrupted. */
const TableToolbar: FC<TableToolbarProps> = ({ search, applied = [], filterForm }) => {
  const t = useTranslations("common.table");
  const { setFilters, removeFilters } = useUrlFilters();
  const isBrowser = useIsBrowser();
  const [open, setOpen] = useState(false);

  const count = applied.filter((filter) => filter.keys).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <SearchBox placeholder={t(`search.${search}`)} clearLabel={t("clearSearch")} />
        {filterForm && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="relative"
                aria-label={count ? t("activeFilters", { count }) : t("filters")}
              >
                <ListFilter />
                {count > 0 && (
                  <span className="absolute -end-1.5 -top-1.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-[0.6875rem] font-semibold text-primary-foreground">
                    {count}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            {/* The form is mounted each time it opens, so it always starts from the URL. */}
            <PopoverContent
              align="end"
              className="max-h-(--radix-popover-content-available-height) w-[min(24rem,calc(100vw-2rem))] overflow-y-auto"
            >
              {filterForm(() => setOpen(false))}
            </PopoverContent>
          </Popover>
        )}
      </div>
      {applied.length > 0 && (
        <div className="flex min-h-7 flex-wrap items-center gap-2">
          {applied.map(({ label, keys }, index) => {
            const text = isBrowser ? label : "…";
            return (
              <span
                key={keys?.join() ?? index}
                className="inline-flex h-7 max-w-full items-center gap-1 rounded-full border bg-card px-3 text-xs font-medium"
              >
                <span className="truncate">{text}</span>
                {keys && (
                  <button
                    type="button"
                    className="-me-1.5 shrink-0 cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                    aria-label={t("removeFilter", { label: text })}
                    onClick={() => removeFilters(keys)}
                  >
                    <X className="size-3" />
                  </button>
                )}
              </span>
            );
          })}
          {count > 0 && (
            <Button type="button" variant="link" size="sm" className="h-7 px-1 text-xs" onClick={() => setFilters(new URLSearchParams())}>
              {t("clearAll")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default TableToolbar;
