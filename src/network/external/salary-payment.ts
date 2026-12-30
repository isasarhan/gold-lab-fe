import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IAddSalaryPayment } from "@/types/salary-payment";

export const getAllSalaryPayments = async (year: string, month?: string, http: AxiosInstance = axiosClient) => {
    const query: Record<string, any> = { year };
    if (month) query['month'] = month;

    const res = await http.get('/api/salary-payment', { params: query });
    return res.data;
}

export const getSalaryPaymentsByEmployee = async (id: string, year: string, month?: string, http: AxiosInstance = axiosClient) => {
    const query: Record<string, any> = { year };
    if (month) query['month'] = month;

    const res = await http.get(`/api/salary-payment/employee/${id}`, { params: query });
    return res.data;
}

export const addSalaryPayment = async (payment: IAddSalaryPayment) => {
    const res = await axiosClient.post('/api/salary-payment/add', payment);
    return res.data;
}
