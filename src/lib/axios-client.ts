import axios from "axios";
import { attachInterceptors } from "./axios-interceptors";
import { getAccessToken } from "./access-token";

const axiosClient = axios.create({ baseURL: process.env.NEXT_PUBLIC_API });
axiosClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

attachInterceptors(axiosClient);

export default axiosClient;
