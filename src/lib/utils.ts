import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** For lists the API sends whole: whether one of the values contains the search. */
export const matchesSearch = (search: string | null, ...values: (string | undefined)[]) => {
  const term = search?.trim().toLowerCase();
  return !term || values.some((value) => value?.toLowerCase().includes(term));
}
