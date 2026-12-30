import { ItemType, Karat } from "@/types/invoice";
import { Currency } from "@/types/receipts";
import { z } from "zod";


export const createSupplyPaymentSchema = () => z.object({
    supplier: z.string().min(2),
    invoiceNb: z.string().min(2),
    weight: z.coerce.number<number>(),
    cash: z.coerce.number<number>(),
    karat: z.coerce.number<number>(),
    currency: z.enum(Currency).default(Currency.Other).optional(),
    date: z.date(),
    description: z.string().optional(),
});

export type SupplyPaymentValues = z.infer<ReturnType<typeof createSupplyPaymentSchema>>;
