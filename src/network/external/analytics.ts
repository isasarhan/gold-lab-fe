import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";

export const findTotalYearRevenue = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/analytics/customer/revenue/year', { params: query });
    return res.data;
}

export const findTotalYearPayments = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/analytics/customer/receipts', { params: query });
    return res.data;
}

export const findCustomerOrderTypes = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/analytics/customer/order-types', { params: query });
    return res.data;
}