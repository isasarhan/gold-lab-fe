import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IUser } from "@/types/user";

export const getAllUsers = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/users', { params: query });
    return res.data;
}

export const getUserById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/users/${id}`);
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