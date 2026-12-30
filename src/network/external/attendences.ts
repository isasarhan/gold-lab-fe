import axoisServer from "@/lib/axios-server";
import axiosClient from "@/lib/axios-client";
import { IAttendence } from "@/types/employee";

export const getAllAttendences = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/attendences', { params: query });
    return res.data;
}

export const getAttendenceById = async (id: string) => {
    const res = await axoisServer.get(`/api/attendences/${id}`);
    return res.data;
}

export const addAttendence = async (attendence: Partial<IAttendence>) => {
    const res = await axiosClient.post('/api/attendences/add', attendence);
    return res.data;
}

export const updateAttendence = async (id: string, attendence: Partial<IAttendence>) => {
    const res = await axiosClient.put(`/api/attendences/${id}`, attendence);
    return res.data;
}

export const uploadAttendenceXlsx = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axiosClient.post('/api/attendences/upload', formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
}
