import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IAddSalaryPayment, IUpdateSalaryPayment } from "@/types/salary-payment";

export const getAllSalaryPayments = async (query: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/salary-payment', { params: query });
    return res.data;
}

export const addSalaryPayment = async (payment: IAddSalaryPayment) => {
    const res = await axiosClient.post('/api/salary-payment/add', payment);
    return res.data;
}

export const updateSalaryPayment = async (id: string, payment: IUpdateSalaryPayment) => {
    const res = await axiosClient.put(`/api/salary-payment/${id}`, payment);
    return res.data;
}

export const deleteSalaryPayment = async (id: string) => {
    const res = await axiosClient.delete(`/api/salary-payment/${id}`);
    return res.data;
}
