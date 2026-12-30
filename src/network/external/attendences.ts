import type { AxiosInstance } from "axios";
import axiosClient from "@/lib/axios-client";
import { IAttendence } from "@/types/employee";

export const getAllAttendences = async (query?: Record<string, any>, http: AxiosInstance = axiosClient) => {
    const res = await http.get('/api/attendances', { params: query });
    return res.data;
}

export const getAttendenceById = async (id: string, http: AxiosInstance = axiosClient) => {
    const res = await http.get(`/api/attendances/${id}`);
    return res.data;
}

export const addAttendence = async (attendence: Partial<IAttendence>) => {
    const res = await axiosClient.post('/api/attendances', attendence);
    return res.data;
}

export const updateAttendence = async (id: string, attendence: Partial<IAttendence>) => {
    const res = await axiosClient.put(`/api/attendances/${id}`, attendence);
    return res.data;
}

export const uploadAttendenceXlsx = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axiosClient.post('/api/attendances/upload', formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
}
