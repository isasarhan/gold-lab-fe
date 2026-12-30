import axoisServer from "@/lib/axios-server";
import axiosClient from "@/lib/axios-client";
import { IOrder } from "@/types/invoice";

export const getAllOrders = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/orders', { params: query });
    return res.data;
}

export const getOrderById = async (id: string) => {
    const res = await axoisServer.get(`/api/orders/${id}`);
    return res.data;
}

export const addOrder = async (order: Partial<IOrder>) => {
    const res = await axiosClient.post('/api/orders/add', order);
    return res.data;
}

export const updateOrder = async (id: string, order: Partial<IOrder>) => {
    const res = await axiosClient.put(`/api/orders/${id}`, order);
    return res.data;
}

export const deleteOrder = async (id: string, query?: { invoiceId: string }) => {
    const res = await axiosClient.delete(`/api/orders/${id}`, { params: query });
    return res.data;
}
