import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';

export interface User {
    id: string;
    name: string;
    email: string;
}

export const useUsers = () => {
    return useQuery<User[]>({
        queryKey: ['users'],
        queryFn: async () => {
            const res = await api.get('/auth/users');
            return res.data;
        },
    });
};
