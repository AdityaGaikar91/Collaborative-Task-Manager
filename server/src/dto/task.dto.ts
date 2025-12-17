import { z } from 'zod';

export const CreateTaskDto = z.object({
    title: z.string().min(1).max(100),
    description: z.string(),
    dueDate: z.string().datetime(), // Expect ISO string
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
});

export const UpdateTaskDto = z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().optional(),
    dueDate: z.string().datetime().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']).optional(),
    assignedToId: z.string().uuid().optional(),
});

export type CreateTaskInput = z.infer<typeof CreateTaskDto>;
export type UpdateTaskInput = z.infer<typeof UpdateTaskDto>;
