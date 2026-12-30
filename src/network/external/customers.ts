import axoisServer from "@/lib/axios-server";
import axiosClient from "@/lib/axios-client";
import { ICustomer } from "@/types/customer";

export const getAllCustomers = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/customers', { params: query });
    return res.data;
}

// Browser-side variant, until the pages that call getAllCustomers on the server have moved to TanStack Query.
export const getAllCustomersClient = async (query?: Record<string, any>) => {
    const res = await axiosClient.get('/api/customers', { params: query });
    return res.data;
}

export const getCustomerById = async (id: string) => {
    const res = await axoisServer.get(`/api/customers/${id}`);
    return res.data;
}

export const getCustomerTypesAnalytics = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/customers/types', { params: query });
    return res.data;
}

export const addCustomer = async (customer: Partial<ICustomer>) => {
    const res = await axiosClient.post('/api/customers/add', customer);
    return res.data;
}

export const updateCustomer = async (id: string, customer: Partial<ICustomer>) => {
    const res = await axiosClient.put(`/api/customers/${id}`, customer);
    return res.data;
}
