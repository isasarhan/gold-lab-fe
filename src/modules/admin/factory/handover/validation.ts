import { z } from "zod";
import { GOLD_DEFAULTS, goldFields, requireCount } from "@/components/form/GoldForm/validation";

export const createHandoverSchema = () =>
  z
    .object({
      ...goldFields,
      from: z.string().min(1),
      fromWorker: z.string(),
      to: z.string().min(1),
      toWorker: z.string(),
      date: z.date(),
    })
    .superRefine(requireCount);

export type HandoverValues = z.output<ReturnType<typeof createHandoverSchema>>;

export const handoverDefaults = () => ({
  ...GOLD_DEFAULTS, from: "vault", fromWorker: "", to: "", toWorker: "", date: new Date(),
});
