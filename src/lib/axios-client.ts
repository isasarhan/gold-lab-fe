import axios from "axios";
import { attachInterceptors } from "./axios-interceptors";
import { getSession } from "next-auth/react";

const axiosClient = axios.create({ baseURL: process.env.NEXT_PUBLIC_API });
axiosClient.interceptors.request.use(async (config) => {
  const session = await getSession();
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session?.accessToken}`;
  }

  return config;
});

attachInterceptors(axiosClient);

export default axiosClient;
