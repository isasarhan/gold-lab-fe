import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { ISaveExpense } from "@/types/expense";

export const getAllExpenses = async (query: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/expenses', { params: query });
    return res.data;
}

export const addExpense = async (expense: ISaveExpense) => {
    const res = await axiosClient.post('/api/expenses/add', expense);
    return res.data;
}

export const updateExpense = async (id: string, expense: ISaveExpense) => {
    const res = await axiosClient.put(`/api/expenses/${id}`, expense);
    return res.data;
}

export const deleteExpense = async (id: string) => {
    const res = await axiosClient.delete(`/api/expenses/${id}`);
    return res.data;
}
