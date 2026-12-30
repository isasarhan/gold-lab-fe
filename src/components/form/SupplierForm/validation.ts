import { z } from "zod";


export const createSupplierSchema = () => z.object({
    name: z.string().min(2),
    phone: z.string().min(8),
    weight: z.coerce.number<number>(),
    cash: z.coerce.number<number>(),
    silver: z.coerce.number<number>(),
    description: z.string().optional(),
});

export type SupplierValues = z.infer<ReturnType<typeof createSupplierSchema>>;
