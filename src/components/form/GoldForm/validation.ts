import { z } from "zod";
import { Karat } from "@/types/invoice";
import { COUNTED_FORMS, ISaveGold } from "@/types/factory";

/** The dropdowns can't hold an empty value. */
export const NONE = "none";

/** Arabic digits (٣٫٥) become 3.5. Empty stays empty, so it isn't read as 0. */
export const toNumber = (value: unknown) => {
  if (typeof value !== "string") return value ?? undefined;
  const text = value
    .trim()
    .replace(/[٠-٩]/g, (digit) => `${digit.charCodeAt(0) - 0x0660}`)
    .replace("٫", ".");
  return text === "" ? undefined : Number(text);
};

/** The inputs hold text until the form is checked; the cast lets the fields share one form type. */
export const number = <T,>(schema: z.ZodType<T>) => z.preprocess(toNumber, schema) as unknown as z.ZodType<T, T>;

/** An empty number field. */
export const EMPTY = "" as unknown as number;

/** What was weighed: the fields shared by a handover and the opening balance. */
export const goldFields = {
  line: z.string().min(1),
  // Milligrams at most, like the API.
  weight: number(z.number().min(0.001).max(1_000_000).multipleOf(0.001)),
  karatGroup: z.enum(Karat),
  karat: number(z.number().min(1).max(999.9).multipleOf(0.001).optional()),
  count: number(z.number().int().min(1).optional()),
  form: z.string().min(1),
  color: z.string(),
  batchNo: z.string().max(50),
  note: z.string().max(500),
};

const goldSchema = z.object(goldFields);

export type GoldValues = z.infer<typeof goldSchema>;

export const GOLD_DEFAULTS = {
  line: "wedding", weight: EMPTY, karatGroup: Karat.K18, karat: EMPTY, count: EMPTY, form: "metal", color: NONE, batchNo: "", note: "",
};

/** Rings and pieces need a count. */
export const requireCount = ({ form, count }: Pick<GoldValues, "form" | "count">, context: z.RefinementCtx) => {
  if (COUNTED_FORMS.includes(form) && !count) {
    context.addIssue({ code: "invalid_type", expected: "number", input: count, path: ["count"] });
  }
};

/** Leaves out what's empty or hidden: the API refuses fields that don't fit the entry. */
export const toSaveGold = (
  { line, weight, karatGroup, karat, count, form, color, batchNo, note }: GoldValues,
  { withKarat }: { withKarat: boolean },
): ISaveGold => ({
  line,
  weight,
  karatGroup,
  form,
  ...(withKarat && karat && { karat }),
  ...(COUNTED_FORMS.includes(form) && count && { count }),
  ...(color !== NONE && { color }),
  ...(batchNo.trim() && { batchNo: batchNo.trim() }),
  ...(note.trim() && { note: note.trim() }),
});
