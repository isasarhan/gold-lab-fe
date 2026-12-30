import { endOfMonth, format, parse, startOfMonth } from "date-fns";

export const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030]

/** The date's day as yyyy-MM-dd, without a time, so it's the same day for the API in any time zone. */
export const toDay = (date: Date) => format(date, "yyyy-MM-dd");

/** A yyyy-MM-dd day, or a date the API stored at midnight UTC, as that same day here. */
export const fromDay = (day: string) => parse(day.slice(0, 10), "yyyy-MM-dd", new Date());

/** The first and last day of the month a date is in. */
export const monthRange = (date: Date) => ({
  startDate: toDay(startOfMonth(date)),
  endDate: toDay(endOfMonth(date)),
});
