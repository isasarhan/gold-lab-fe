import { z } from "zod";
import { CustomerType } from "@/types/customer";

export const createCustomerSchema = () => z.object({
    name: z.string().min(2),
    email: z.email(),
    phone: z.string().min(8),
    location: z.string().min(2),
    type: z.enum(CustomerType).default(CustomerType.Retailer).optional(),
});

export type CustomerValues = z.infer<ReturnType<typeof createCustomerSchema>>;
