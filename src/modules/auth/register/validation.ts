import { Role } from "@/types/user"
import * as z from "zod"


export const formSchema = z.object({
    username: z.string().min(2),
    firstName: z.string().min(2),
    lastName: z.string().min(2),
    email: z.email(),
    isSuperAdmin: z.boolean().optional(),
    isApproved: z.boolean().optional(),
    password: z.string().min(8),
    phone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
    profileUrl: z.string().optional(),
    role: z.enum(Role).default(Role.User).optional(),

})
