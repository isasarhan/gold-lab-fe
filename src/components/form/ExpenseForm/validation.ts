import { ExpenseType } from "@/types/expense";
import { z } from "zod";

export const createExpenseSchema = () => z.object({
    // An empty amount becomes 0, so the minimum also catches it.
    amount: z.coerce.number<number>().min(0.01).multipleOf(0.01),
    description: z.string().trim().optional(),
    date: z.date(),
    category: z.string().min(1),
    type: z.enum(ExpenseType),
});

export type ExpenseValues = z.infer<ReturnType<typeof createExpenseSchema>>;
