import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { ISupplier } from "@/types/supplier";

export const getAllSuppliers = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/suppliers', { params: query });
    return res.data;
}

export const getSupplierById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/suppliers/${id}`);
    return res.data;
}

export const addSupplier = async (supplier: Partial<ISupplier>) => {
    const res = await axiosClient.post(`/api/suppliers/add`, supplier);
    return res.data;
}

export const updateSupplier = async (id: string, supplier: Partial<ISupplier>) => {
    const res = await axiosClient.put(`/api/suppliers/${id}`, supplier);
    return res.data;
}

export const deleteSupplier = async (id: string) => {
    const res = await axiosClient.delete(`/api/suppliers/${id}`);
    return res.data;
}