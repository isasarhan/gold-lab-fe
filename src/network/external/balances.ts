import axoisServer from "@/lib/axios-server";
import axios from "axios";
import { IBalance, IBalanceUpdate } from "@/types/balance";
import axiosClient from "@/lib/axios-client";

export const getAllBalances = async (query?: Record<string, any>) => {
    try {
        const res = await axoisServer.get('/api/balances', { params: query });
        return res.data;
    } catch (e) {
        console.error(e);
        throw new Error("Failed to fetch Balances");
    }
}

export const getBalancesTotal = async (query?: Record<string, any>) => {
    try {
        const res = await axoisServer.get('/api/balances/total', { params: query });
        return res.data;
    } catch (e) {
        console.error(e);
        throw new Error("Failed to fetch Balances");
    }
}

export const getBalanceByCustomer = async (customerId: string) => {
    try {
        const res = await axoisServer.get(`/api/balances/customer/${customerId}`);
        return res.data;
    } catch (e) {
        console.error(e);
        throw new Error("Failed to fetch Balance");
    }
}

// Browser-side variant; resolves to null when the customer has no balance yet.
export const getBalanceByCustomerClient = async (customerId: string): Promise<IBalance | null> => {
    try {
        const res = await axiosClient.get(`/api/balances/customer/${customerId}`);
        return res.data || null;
    } catch (e) {
        console.error(e);
        return null;
    }
}

export const getBalanceById = async (id: string) => {
    try {
        const res = await axoisServer.get(`/api/balances/${id}`);
        return res.data;
    } catch (e) {
        console.error(e);
        throw new Error("Failed to fetch Balances");
    }
}

export const addBalance = async (balance: Partial<IBalance>) => {
    try {
        const res = await axiosClient.post('/api/balances/add', balance);
        return res.data;
    } catch (e) {
        console.error(e);
        throw new Error("Failed to fetch Balances");
    }
}

export const updateBalance = async (id: string, balance: Partial<IBalanceUpdate>) => {
    try {
        const res = await axiosClient.put(`/api/balances/${id}`, balance);
        return res.data;
    } catch (e) {
        console.error(e);
        throw new Error("Failed to fetch Balances");
    }
}