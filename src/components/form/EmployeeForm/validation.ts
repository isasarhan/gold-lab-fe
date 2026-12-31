import { z } from "zod";

/** An empty box becomes null, so clearing it also removes a saved value. */
const emptyToNull = (value: string | null | undefined) => value?.trim() || null;

export const createEmployeeSchema = () => z.object({
    name: z.string().min(2),
    email: z.preprocess(emptyToNull, z.email().nullable()).optional(),
    phone: z.preprocess(emptyToNull, z.string().min(8).nullable()).optional(),
    position: z.string().min(2),
    salary: z.coerce.number<number>(),
    sections: z.array(z.string()),
    active: z.boolean(),
});

export type EmployeeValues = z.infer<ReturnType<typeof createEmployeeSchema>>;
