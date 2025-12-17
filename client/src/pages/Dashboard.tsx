import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTasks, type Task } from '../hooks/useTasks';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { TaskCard } from '../components/TaskCard';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ProfileEditor } from '../components/ProfileEditor';
import { NotificationCenter } from '../components/NotificationCenter';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { config } from '../config';

// Mock notification component for Toast
const Notification = ({ message, onClose }: { message: string; onClose: () => void }) => (
    <div className="fixed bottom-4 right-4 bg-slate-900 text-white p-4 rounded-lg shadow-lg z-50 flex gap-4 items-center animate-in slide-in-from-bottom">
        <span>{message}</span>
        <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
    </div>
);

const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    dueDate: z.string(),
});

type CreateTaskForm = z.infer<typeof createTaskSchema>;

export default function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    // State
    const [filterPriority, setFilterPriority] = useState<string>('');
    const [showMyTasks, setShowMyTasks] = useState(false);
    const [showOverdue, setShowOverdue] = useState(false);
    const [sortBy, setSortBy] = useState<string>('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [isCreating, setIsCreating] = useState(false);
    const [notification, setNotification] = useState<string | null>(null);
    const [isEditingProfile, setIsEditingProfile] = useState(false);

    // Queries & Mutations
    const { tasks, createTask, updateTask, deleteTask } = useTasks({
        priority: filterPriority ? (filterPriority as Task['priority']) : undefined,
        sortBy,
        sortOrder
    });

    const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateTaskForm>({
        resolver: zodResolver(createTaskSchema),
        defaultValues: { priority: 'MEDIUM' }
    });

    // Auth Redirect
    useEffect(() => {
        if (!user) navigate('/login');
    }, [user, navigate]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const onSubmit = async (data: CreateTaskForm) => {
        try {
            await createTask.mutateAsync({
                ...data,
                dueDate: new Date(data.dueDate).toISOString()
            });
            setIsCreating(false);
            reset();
        } catch (e) {
            console.error(e);
        }
    };



    // Global Socket Logic for Notifications
    useEffect(() => {
        const socket = io(config.SOCKET_URL, {
            withCredentials: true,
        });

        socket.on('notification', (rawNotif: any) => {
            // Invalidate notifications query to refresh the list in NotificationCenter
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            // Show toast
            setNotification(rawNotif.message);
        });

        return () => {
            socket.disconnect();
        };
    }, [queryClient]);

    const filteredTasks = tasks?.filter(t => {
        if (showMyTasks && user) {
            if (t.assignedToId !== user.id && t.creatorId !== user.id) return false;
        }
        if (showOverdue) {
            const isOverdue = new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED';
            if (!isOverdue) return false;
        }
        return true;
    });

    const columns: { id: Task['status']; label: string }[] = [
        { id: 'TODO', label: 'To Do' },
        { id: 'IN_PROGRESS', label: 'In Progress' },
        { id: 'REVIEW', label: 'Review' },
        { id: 'COMPLETED', label: 'Completed' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {notification && <Notification message={notification} onClose={() => setNotification(null)} />}
            {isEditingProfile && <ProfileEditor onClose={() => setIsEditingProfile(false)} />}

            <header className="bg-white shadow sticky top-0 z-10">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900 hidden md:block">AbleSpace</h1>
                        <select
                            className="border rounded p-1 text-sm bg-gray-50"
                            value={filterPriority}
                            onChange={(e) => setFilterPriority(e.target.value)}
                        >
                            <option value="">All Priorities</option>
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                            <option value="URGENT">Urgent</option>
                        </select>
                        <Button
                            variant={showMyTasks ? "default" : "outline"}
                            onClick={() => setShowMyTasks(!showMyTasks)}
                            className="text-xs h-8"
                        >
                            {showMyTasks ? 'My Tasks Only' : 'All Tasks'}
                        </Button>
                        <Button
                            variant={showOverdue ? "destructive" : "outline"}
                            onClick={() => setShowOverdue(!showOverdue)}
                            className="text-xs h-8"
                        >
                            {showOverdue ? 'Overdue Only' : 'Show Overdue'}
                        </Button>
                        <select
                            className="border rounded p-1 text-sm bg-gray-50"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="createdAt">Newest Created</option>
                            <option value="dueDate">Due Date</option>
                        </select>
                        <select
                            className="border rounded p-1 text-sm bg-gray-50"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                        >
                            <option value="asc">Asc</option>
                            <option value="desc">Desc</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2 md:gap-4">
                        <NotificationCenter />
                        <span
                            className="text-sm font-medium text-gray-500 hidden sm:inline truncate max-w-[100px] cursor-pointer hover:text-blue-600"
                            onClick={() => setIsEditingProfile(true)}
                        >
                            {user?.name}
                        </span>
                        <Button onClick={() => setIsCreating(!isCreating)} variant={isCreating ? "outline" : "default"} className="h-8 text-xs md:h-10 md:text-sm">
                            {isCreating ? 'Cancel' : 'New Task'}
                        </Button>
                        <Button variant="outline" onClick={handleLogout} className="h-8 text-xs md:h-10 md:text-sm">
                            Logout
                        </Button>
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-x-auto">
                {isCreating && (
                    <div className="mx-auto max-w-md mt-6 p-4 animate-in slide-in-from-top-4 fade-in">
                        <Card>
                            <CardHeader><CardTitle>Create New Task</CardTitle></CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                    <div>
                                        <Input placeholder="Task Title" {...register('title')} />
                                        {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
                                    </div>
                                    <div>
                                        <textarea
                                            className="w-full border rounded p-2 text-sm"
                                            placeholder="Description"
                                            rows={3}
                                            {...register('description')}
                                        />
                                        {errors.description && <p className="text-red-500 text-xs">{errors.description.message}</p>}
                                    </div>
                                    <div className="flex gap-2">
                                        <select {...register('priority')} className="border rounded p-2 text-sm flex-1">
                                            <option value="LOW">Low</option>
                                            <option value="MEDIUM">Medium</option>
                                            <option value="HIGH">High</option>
                                            <option value="URGENT">Urgent</option>
                                        </select>
                                        <Input type="date" {...register('dueDate')} className="flex-1" />
                                    </div>
                                    {errors.dueDate && <p className="text-red-500 text-xs">{errors.dueDate.message}</p>}
                                    <Button type="submit" className="w-full">Create Task</Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                )}

                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 h-full">
                    <div className="flex gap-4 h-full min-w-[800px] overflow-auto pb-4">
                        {columns.map(col => (
                            <div key={col.id} className="flex-1 bg-gray-100/50 rounded-lg p-3 min-w-[250px] border border-transparent hover:border-gray-200 transition-colors">
                                <h2 className="font-semibold text-gray-700 mb-3 flex justify-between items-center">
                                    {col.label}
                                    <span className="bg-white text-gray-700 text-xs py-0.5 px-2 rounded-full border shadow-sm">
                                        {filteredTasks?.filter(t => t.status === col.id).length || 0}
                                    </span>
                                </h2>
                                <div className="space-y-3">
                                    {filteredTasks?.filter(t => t.status === col.id).map(task => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            onDelete={() => deleteTask.mutate(task.id)}
                                            onStatusChange={(id, status) => updateTask.mutate({ id, data: { status } })}
                                            onAssign={(id, userId) => updateTask.mutate({ id, data: { assignedToId: userId || undefined } })}
                                        />
                                    ))}
                                    {filteredTasks?.filter(t => t.status === col.id).length === 0 && (
                                        <div className="text-center text-gray-400 text-xs py-8 border-2 border-dashed rounded-lg">
                                            No tasks
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
