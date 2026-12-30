import { ApiError } from "@/lib/api-error";

/** Some API reads answer 200 with an empty body when the record doesn't exist; this makes it a 404 error. */
export const orNotFound = <T>(value: T | null | undefined | "", name: string): T => {
  if (value) return value;
  const message = `${name} not found`;
  throw new ApiError(message, { status: 404, messages: [message] });
};
