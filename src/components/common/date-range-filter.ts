import { endOfDay, format, isValid } from "date-fns";
import { UseFormSetError } from "react-hook-form";
import type { AppliedFilter } from "./table-toolbar";

/** Text is a half-typed date, null an empty field. */
type DateField = Date | string | null;

export interface DateRange {
  startDate: DateField;
  endDate: DateField;
}

const ENGLISH = { incomplete: "Enter a full date (dd/mm/yyyy)", order: "Must be on or after the start date" };

const read = (params: URLSearchParams, name: keyof DateRange) => {
  const value = params.get(name);
  const date = value ? new Date(value) : null;
  return date && isValid(date) ? date : null;
};

/** The range in the URL. Without an end date the form offers today. */
export const toDateRange = (params: URLSearchParams): DateRange => ({
  startDate: read(params, "startDate"),
  endDate: read(params, "endDate") ?? new Date(),
});

/** Puts the range of a timestamp filter in `params`. Without a start date there's no range. False when a date is wrong. */
export const writeDateRange = (
  { startDate, endDate }: DateRange,
  params: URLSearchParams,
  setError: UseFormSetError<DateRange>,
  messages = ENGLISH,
) => {
  if (!startDate) return true;
  const fail = (name: keyof DateRange, message: string) => {
    setError(name, { message });
    return false;
  };
  if (!(startDate instanceof Date)) return fail("startDate", messages.incomplete);
  if (!(endDate instanceof Date)) return fail("endDate", messages.incomplete);
  // The picked day is included, up to its last moment.
  const end = endOfDay(endDate);
  if (startDate > end) return fail("endDate", messages.order);
  params.set("startDate", startDate.toISOString());
  params.set("endDate", end.toISOString());
  return true;
};

export const formatRange = (start: Date, end: Date) => `${format(start, "dd/MM/yyyy")} – ${format(end, "dd/MM/yyyy")}`;

/** The label of the range in the URL; the API only uses it when both dates are there. */
export const appliedDateRange = (params: URLSearchParams): AppliedFilter[] => {
  const [start, end] = [read(params, "startDate"), read(params, "endDate")];
  return start && end ? [{ label: formatRange(start, end), keys: ["startDate", "endDate"] }] : [];
};
