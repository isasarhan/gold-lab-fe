import axoisServer from "@/lib/axios-server";

export const findTotalYearRevenue = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/analytics/customer/revenue/year', { params: query });
    return res.data;
}

export const findTotalYearPayments = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/analytics/customer/receipts', { params: query });
    return res.data;
}

export const findCustomerOrderTypes = async (query?: Record<string, any>) => {
    const res = await axoisServer.get('/api/analytics/customer/order-types', { params: query });
    return res.data;
}