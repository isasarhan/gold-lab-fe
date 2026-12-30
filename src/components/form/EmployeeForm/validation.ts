import { z } from "zod";

export const createEmployeeSchema = () => z.object({
    name: z.string().min(2),
    email: z.email().optional(),
    phone: z.string().min(8),
    position: z.string().min(2),
    salary: z.coerce.number<number>(),
});

export type EmployeeValues = z.infer<ReturnType<typeof createEmployeeSchema>>;
