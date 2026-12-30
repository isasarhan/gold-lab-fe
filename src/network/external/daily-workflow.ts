import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IDailyWorkflow } from "@/types/daily-workflow";

export const getAllDailyWorkflows = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/daily-workflow', { params: query });
    return res.data;
}

export const getDailyWorkflowByDate = async (date: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/daily-workflow/date/${date}`);
    return res.data;
}

export const getDailyWorkflowById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/daily-workflow/${id}`);
    return res.data;
}

export const addDailyWorkflow = async (workflow: Partial<IDailyWorkflow>) => {
    const res = await axiosClient.post('/api/daily-workflow/add', workflow);
    return res.data;
}

export const updateDailyWorkflow = async (id: string, workflow: Partial<IDailyWorkflow>) => {
    const res = await axiosClient.put(`/api/daily-workflow/${id}`, workflow);
    return res.data;
}
