import { createTask, updateTask } from '../src/services/task.service';
import { prisma } from '../src/utils/prisma';
import { getIO } from '../src/utils/socket';

// Mock dependencies
jest.mock('../src/utils/prisma', () => ({
    prisma: {
        task: {
            create: jest.fn(),
            update: jest.fn(),
            findUnique: jest.fn(),
        },
        notification: {
            create: jest.fn(),
        },
    },
}));

jest.mock('../src/utils/socket', () => ({
    getIO: jest.fn(),
}));

describe('Task Service', () => {
    const mockEmit = jest.fn();
    (getIO as jest.Mock).mockReturnValue({ emit: mockEmit });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createTask', () => {
        it('should create a task and emit event', async () => {
            const input = {
                title: 'Test Task',
                description: 'Desc',
                priority: 'LOW' as const,
                dueDate: '2023-01-01',
                status: 'TODO' as const
            };
            const creatorId = 'user1';
            const mockTask = { id: 't1', ...input, creatorId, createdAt: new Date(), updatedAt: new Date(), dueDate: new Date(input.dueDate) };

            (prisma.task.create as jest.Mock).mockResolvedValue(mockTask);

            const result = await createTask(input, creatorId);

            expect(prisma.task.create).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({ title: 'Test Task', creatorId: 'user1' })
            }));
            expect(mockEmit).toHaveBeenCalledWith('task:created', mockTask);
            expect(result).toEqual(mockTask);
        });
    });

    describe('updateTask', () => {
        it('should update task and emit notification if assigned', async () => {
            const taskId = 't1';
            const input = { assignedToId: 'user2' };
            const existingTask = { id: taskId, title: 'Test Task', assignedToId: 'user1' };
            const updatedTask = { ...existingTask, assignedToId: 'user2' };

            (prisma.task.findUnique as jest.Mock).mockResolvedValue(existingTask);
            (prisma.task.update as jest.Mock).mockResolvedValue(updatedTask);
            (prisma.notification.create as jest.Mock).mockResolvedValue({ id: 'n1', message: 'assigned', userId: 'user2' });

            const result = await updateTask(taskId, input);

            expect(prisma.task.update).toHaveBeenCalled();
            expect(prisma.notification.create).toHaveBeenCalled();
            expect(mockEmit).toHaveBeenCalledWith('notification', expect.any(Object));
            expect(result).toEqual(updatedTask);
        });

        it('should throw error if task not found', async () => {
            (prisma.task.findUnique as jest.Mock).mockResolvedValue(null);
            await expect(updateTask('nonexistent', {})).rejects.toThrow('Task not found');
        });
    });
});
