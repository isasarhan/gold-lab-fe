import axoisServer from "@/lib/axios-server";
import { IUser } from "@/types/user";

export const login = async (email: string, password: string) => {
    const res = await axoisServer.post(`/api/auth/login`, { email, password })
    return res.data;
}

export const register = async (user: Partial<IUser>) => {
    const res = await axoisServer.post(`/api/auth/register`, user);
    return res.data;
}
