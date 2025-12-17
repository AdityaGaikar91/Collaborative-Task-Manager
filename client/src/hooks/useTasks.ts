import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/axios';
import { io, Socket } from 'socket.io-client';

export interface Task {
    id: string;
    title: string;
    description: string;
    dueDate: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';
    assignedToId?: string;
    creatorId: string;
    createdAt: string;
}

let socket: Socket;

export const useTasks = (filters: {
    status?: Task['status'];
    priority?: Task['priority'];
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
} = {}) => {
    const queryClient = useQueryClient();

    // Initialize Socket (Singleton-ish)
    useEffect(() => {
        if (!socket) {
            socket = io('http://localhost:5000');
        }

        socket.on('connect', () => {
            console.log('Connected to socket server');
        });

        socket.on('task:created', () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        });

        socket.on('task:updated', (updatedTask: Task) => {
            queryClient.setQueryData(['tasks'], (oldTasks: Task[] | undefined) => {
                if (!oldTasks) return oldTasks;
                return oldTasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
            });
            queryClient.invalidateQueries({ queryKey: ['tasks'] }); // Fallback
        });

        socket.on('task:deleted', (deletedId: string) => {
            queryClient.setQueryData(['tasks'], (oldTasks: Task[] | undefined) => {
                if (!oldTasks) return oldTasks;
                return oldTasks.filter((t) => t.id !== deletedId);
            });
        });

        return () => {
            // Don't disconnect socket to keep persistent? Or disconnect on unmount?
            // For global updates, better keep it. or unregister listeners.
            socket.off('task:created');
            socket.off('task:updated');
            socket.off('task:deleted');
        };
    }, [queryClient]);

    const { data: tasks, isLoading, error } = useQuery<Task[]>({
        queryKey: ['tasks', filters],
        queryFn: async () => {
            const validFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v != null && v !== '')
            );
            const params = new URLSearchParams(validFilters as any);
            const res = await api.get(`/tasks?${params}`);
            return res.data;
        },
    });

    const createTask = useMutation({
        mutationFn: async (newTask: Partial<Task>) => {
            const res = await api.post('/tasks', newTask);
            return res.data;
        },
    });

    const updateTask = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<Task> }) => {
            const res = await api.patch(`/tasks/${id}`, data);
            return res.data;
        },
    });

    const deleteTask = useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/tasks/${id}`);
        },
    });

    return {
        tasks,
        isLoading,
        error,
        createTask,
        updateTask,
        deleteTask,
    };
};
