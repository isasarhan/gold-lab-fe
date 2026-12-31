import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";

export const getAllExpenseCategories = async (http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/expense-categories');
    return res.data;
}

export const addExpenseCategory = async (name: string) => {
    const res = await axiosClient.post('/api/expense-categories/add', { name });
    return res.data;
}

export const updateExpenseCategory = async (id: string, name: string) => {
    const res = await axiosClient.put(`/api/expense-categories/${id}`, { name });
    return res.data;
}

export const deleteExpenseCategory = async (id: string) => {
    const res = await axiosClient.delete(`/api/expense-categories/${id}`);
    return res.data;
}
