import { z } from "zod";

export const createExpenseCategorySchema = () => z.object({
    name: z.string().trim().min(1).max(50),
});

export type ExpenseCategoryValues = z.infer<ReturnType<typeof createExpenseCategorySchema>>;
