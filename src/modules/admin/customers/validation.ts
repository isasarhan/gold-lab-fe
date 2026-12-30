import { z } from "zod";
import { CustomerType } from "@/types/customer";


const AddCustomerSchema = z.object({
    name: z.string().min(2),
    email: z.email(),
    phone: z.string().min(8),
    location: z.string().min(2),
    type: z.enum(CustomerType).default(CustomerType.Retailer).optional(),
});

export { AddCustomerSchema };
