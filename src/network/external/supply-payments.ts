import axoisServer from "@/lib/axios-server";
import axiosClient from "@/lib/axios-client";
import { ISupplyPayment } from "@/types/supply-payments";

export const getAllSupplyPayments = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/supply-payments', { params: query });
    return res.data;
}

export const getSupplyPaymentById = async (id: string) => {
    const res = await axoisServer.get(`/api/supply-payments/${id}`);
    return res.data;
}

export const addSupplyPayment = async (payment: Partial<ISupplyPayment>) => {
    const res = await axiosClient.post('/api/supply-payments/add', payment);
    return res.data;
}

export const addSupplyPaymentBulk = async (payments: Partial<ISupplyPayment[]>) => {
    const res = await axiosClient.post('/api/supply-payments/add/bulk', payments);
    return res.data;
}

export const updateSupplyPayment = async (id: string, payment: Partial<ISupplyPayment>) => {
    const res = await axiosClient.put(`/api/supply-payments/${id}`, payment);
    return res.data;
}

export const deleteSupplyPayment = async (id: string) => {
    const res = await axiosClient.delete(`/api/supply-payments/${id}`);
    return res.data;
}
