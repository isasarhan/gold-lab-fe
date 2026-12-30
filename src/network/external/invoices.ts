import axoisServer from "@/lib/axios-server";
import axiosClient from "@/lib/axios-client";
import { IِAddInvoice } from "@/types/invoice";

export const getAllInvoices = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/invoices', { params: query });
    return res.data;
}

export const getInvoiceById = async (id: string) => {
    const res = await axoisServer.get(`/api/invoices/${id}`);
    return res.data;
}

export const addInvoice = async (invoice: Partial<IِAddInvoice>) => {
    const res = await axiosClient.post('/api/invoices/add', invoice);
    return res.data;
}

export const updateInvoice = async (id: string, invoice: Partial<IِAddInvoice>) => {
    const res = await axiosClient.put(`/api/invoices/${id}`, invoice);
    return res.data;
}

export const deleteInvoice = async (id: string) => {
    const res = await axiosClient.delete(`/api/invoices/${id}`);
    return res.data;
}
