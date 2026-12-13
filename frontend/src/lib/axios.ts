import axios, { AxiosError } from "axios";

type TokenGetter = () => Promise<string | null>;

//* Clerk session tokens are short-lived (~60s), so fetch a fresh one per request
let getToken: TokenGetter | null = null;
export const setTokenGetter = (getter: TokenGetter | null) => {
  getToken = getter;
};
export const getAuthToken = async () => (getToken ? getToken() : null);

export const axiosInstance = axios.create({
  baseURL: import.meta.env.MODE === "development" ? "http://localhost:9000/api" : "/api",
});

axiosInstance.interceptors.request.use(async (config) => {
  const token = await getAuthToken().catch(() => null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

//* safe message extraction for network errors that have no response body
export const getErrorMessage = (error: unknown, fallback = "Something went wrong") => {
  if (error instanceof AxiosError) {
    return (error.response?.data as { message?: string } | undefined)?.message ?? error.message;
  }
  return error instanceof Error ? error.message : fallback;
};
