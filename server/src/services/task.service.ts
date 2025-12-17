import { prisma } from '../utils/prisma';
import { CreateTaskInput, UpdateTaskInput } from '../dto/task.dto';
import { getIO } from '../utils/socket';
import { AppError } from '../middleware/error.middleware';

export const createTask = async (input: CreateTaskInput, creatorId: string) => {
    const task = await prisma.task.create({
        data: {
            ...input,
            dueDate: new Date(input.dueDate),
            creatorId,
        },
        include: {
            creator: { select: { id: true, name: true } },
            assignedTo: { select: { id: true, name: true } },
        },
    });

    getIO().emit('task:created', task);
    return task;
};

export const getTasks = async (filters: any) => {
    const { status, priority, sortBy, sortOrder } = filters;

    const tasks = await prisma.task.findMany({
        where: {
            status: status && status !== 'undefined' ? status : undefined,
            priority: priority && priority !== 'undefined' ? priority : undefined,
        },
        orderBy: {
            [sortBy || 'createdAt']: sortOrder || 'desc',
        },
        include: {
            creator: { select: { id: true, name: true } },
            assignedTo: { select: { id: true, name: true } },
        },
    });

    return tasks;
};

export const updateTask = async (id: string, input: UpdateTaskInput) => {
    const existingTask = await prisma.task.findUnique({ where: { id } });
    if (!existingTask) throw new AppError('Task not found', 404);

    const task = await prisma.task.update({
        where: { id },
        data: {
            ...input,
            dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        },
        include: {
            creator: { select: { id: true, name: true } },
            assignedTo: { select: { id: true, name: true } },
        },
    });

    getIO().emit('task:updated', task);

    if (input.assignedToId && input.assignedToId !== existingTask.assignedToId) {
        const message = `You have been assigned to task: ${task.title}`;

        // Create persistent notification
        const notification = await prisma.notification.create({
            data: {
                userId: input.assignedToId,
                message,
            },
        });

        // Emit real-time event
        getIO().emit('notification', notification);
    }

    return task;
};

export const deleteTask = async (id: string) => {
    const existingTask = await prisma.task.findUnique({ where: { id } });
    if (!existingTask) throw new AppError('Task not found', 404);

    await prisma.task.delete({ where: { id } });

    getIO().emit('task:deleted', id);
};
