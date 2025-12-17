import type { Task } from '../hooks/useTasks';
import { useUsers } from '../hooks/useUsers';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { format } from 'date-fns';

interface TaskCardProps {
    task: Task;
    onDelete: (id: string) => void;
    onStatusChange: (id: string, status: Task['status']) => void;
    onAssign?: (id: string, userId: string) => void;
}

export const TaskCard = ({ task, onDelete, onStatusChange, onAssign }: TaskCardProps) => {
    const { data: users } = useUsers();

    const priorityColors = {
        LOW: 'bg-green-100 text-green-800',
        MEDIUM: 'bg-yellow-100 text-yellow-800',
        HIGH: 'bg-orange-100 text-orange-800',
        URGENT: 'bg-red-100 text-red-800',
    };

    return (
        <Card className="mb-4">
            <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start">
                    <CardTitle className="text-base font-semibold">{task.title}</CardTitle>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${priorityColors[task.priority]}`}>
                        {task.priority}
                    </span>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-2">
                <p className="text-sm text-gray-500 mb-3 line-clamp-3">{task.description}</p>
                <div className="flex justify-between items-center text-xs text-gray-400 mb-4">
                    <span>Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
                    <div className="flex items-center gap-1">
                        <span>Assigned:</span>
                        <select
                            className="bg-transparent border-none text-xs text-gray-600 focus:ring-0 cursor-pointer max-w-[100px]"
                            value={task.assignedToId || ''}
                            onChange={(e) => onAssign && onAssign(task.id, e.target.value)}
                        >
                            <option value="">Unassigned</option>
                            {users?.map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="flex justify-between gap-2">
                    <select
                        className="text-xs border rounded p-1"
                        value={task.status}
                        onChange={(e) => onStatusChange(task.id, e.target.value as Task['status'])}
                    >
                        <option value="TODO">To Do</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="REVIEW">Review</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                    <Button variant="destructive" onClick={() => onDelete(task.id)} className="h-6 text-xs px-2 bg-red-500 text-white">
                        Del
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};
