import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IEmployee } from "@/types/employee";

export const getAllEmployees = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/employees', { params: query });
    return res.data;
}

export const getEmployeeById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/employees/${id}`);
    return res.data;
}

export const addEmployee = async (employee: Partial<IEmployee>) => {
    const res = await axiosClient.post('/api/employees/add', employee);
    return res.data;
}

export const updateEmployee = async (id: string, employee: Partial<IEmployee>) => {
    const res = await axiosClient.put(`/api/employees/${id}`, employee);
    return res.data;
}
