import { ItemType, Karat } from "@/types/invoice";
import { z } from "zod";

export const createOrderSchema = () => z.object({
    customer: z.string().min(2),
    weight: z.coerce.number<number>(),
    karat: z.enum(Karat).default(Karat.K18).optional(),
    perGram: z.coerce.number<number>(),
    perItem: z.coerce.number<number>(),
    invoiceNb: z.string().min(2),
    type: z.enum(ItemType).default(ItemType.LAZER).optional(),
    quantity: z.coerce.number<number>(),
    description: z.string().optional(),
    date: z.date(),
});

export const createInvoiceSchema = () => z.object({
    customer: z.string().min(2),
    invoiceNb: z.string().min(2),
    orders: createOrderSchema(),
    totalWeight: z.coerce.number<number>(),
    totalCash: z.coerce.number<number>(),
    date: z.date(),
});

export type OrderValues = z.infer<ReturnType<typeof createOrderSchema>>;
export type InvoiceValues = z.infer<ReturnType<typeof createInvoiceSchema>>;
