import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';

export interface User {
    id: string;
    name: string;
    email: string;
}

export const useAuth = () => {
    const queryClient = useQueryClient();

    const { data: user, isLoading } = useQuery<User>({
        queryKey: ['me'],
        queryFn: async () => {
            const res = await api.get('/auth/me');
            return res.data.user;
        },
        retry: false,
    });

    const loginMutation = useMutation({
        mutationFn: async (credentials: any) => {
            const res = await api.post('/auth/login', credentials);
            return res.data;
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['me'], data.user);
        },
    });

    const registerMutation = useMutation({
        mutationFn: async (credentials: any) => {
            const res = await api.post('/auth/register', credentials);
            return res.data;
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['me'], data.user);
        },
    });

    const logoutMutation = useMutation({
        mutationFn: async () => {
            queryClient.setQueryData(['me'], null);
        },
    });

    const updateProfileMutation = useMutation({
        mutationFn: async (data: Partial<User> & { password?: string }) => {
            const res = await api.patch('/auth/profile', data);
            return res.data.user;
        },
        onSuccess: (updatedUser) => {
            queryClient.setQueryData(['me'], updatedUser);
        },
    });

    return {
        user,
        isLoading,
        isAuthenticated: !!user,
        login: loginMutation.mutateAsync,
        register: registerMutation.mutateAsync,
        logout: logoutMutation.mutateAsync,
        updateProfile: updateProfileMutation.mutateAsync,
    };
};
