import axiosClient from "@/lib/axios-client";
import axoisServer from "@/lib/axios-server";
import { IUser } from "@/types/user";

export const getAllUsers = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/users', { params: query });
    return res.data;
}

export const getUserById = async (id: string) => {
    const res = await axoisServer.get(`/api/users/${id}`);
    return res.data;
}

export const addUser = async (user: Partial<IUser>) => {
    const res = await axiosClient.post(`/api/users/add`, user);
    return res.data;
}

export const updateUser = async (id: string, user: Partial<IUser>) => {
    const res = await axiosClient.put(`/api/users/${id}`, user);
    return res.data;
}

export const deleteUser = async (id: string) => {
    const res = await axiosClient.delete(`/api/users/${id}`);
    return res.data;
}