import { z } from "zod";
import { Sector } from "@/types/daily-workflow";
import { Karat } from "@/types/invoice";


const dailyReportSchema = z.object({
    date: z.date(),
    from: z.enum(Sector),
    to: z.enum(Sector),
    karat: z.enum(Karat),
    weight: z.coerce.number(),
    quantity: z.coerce.number().optional(),
    description: z.string().optional(),
});

export { dailyReportSchema as AddDailyReportSchema };
