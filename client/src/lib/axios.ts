import axios from 'axios';
import { config } from '../config';

const api = axios.create({
    baseURL: config.API_URL,
    withCredentials: true, // Send cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle global errors like 401 Unauthorized (redirect to login)
        if (error.response?.status === 401) {
            // Logic to redirect or clear session state
        }
        return Promise.reject(error);
    }
);

export default api;
