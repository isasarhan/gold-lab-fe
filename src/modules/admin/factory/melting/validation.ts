import { z } from "zod";
import { EMPTY, goldFields, NONE, number, requireCount } from "@/components/form/GoldForm/validation";
import { Karat } from "@/types/invoice";
import { SECTION_ITSELF } from "../components/worker-options";

const { line, weight, karatGroup, karat, count, form, color, batchNo, note } = goldFields;

export const createMeltSchema = () =>
  z.object({
    line,
    date: z.date(),
    melter: z.string(),
    inputs: z.array(z.object({ source: z.string().min(1), weight, count, form, color }).superRefine(requireCount)).min(1),
    alloy: number(z.number().min(0).max(1_000_000).multipleOf(0.001).optional()),
    to: z.string().min(1),
    karatGroup,
    karat,
    weight,
    color,
    batchNo,
    note,
  });

export type MeltValues = z.output<ReturnType<typeof createMeltSchema>>;

export const emptyInput = () => ({ source: "", weight: EMPTY, count: EMPTY, form: "metal", color: NONE });

export const meltDefaults = () => ({
  line: "wedding", date: new Date(), melter: SECTION_ITSELF, inputs: [emptyInput()], alloy: EMPTY, to: "vault", karatGroup: Karat.K18,
  karat: EMPTY, weight: EMPTY, color: NONE, batchNo: "", note: "",
});
