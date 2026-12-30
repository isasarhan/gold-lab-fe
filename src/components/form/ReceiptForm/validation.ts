import { Currency } from "@/types/receipts";
import { z } from "zod";


export const createReceiptSchema = () => z.object({
    customer: z.string().min(2),
    invoiceNb: z.string().min(2),
    weight: z.coerce.number<number>(),
    cash: z.coerce.number<number>(),
    karat: z.coerce.number<number>(),
    date: z.date(),
    description: z.string().optional(),
    currency: z.enum(Currency).default(Currency.Usd).optional(),
});

export type ReceiptValues = z.infer<ReturnType<typeof createReceiptSchema>>;
