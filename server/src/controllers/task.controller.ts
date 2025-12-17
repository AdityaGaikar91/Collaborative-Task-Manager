import { Request, Response, NextFunction } from 'express';
import * as taskService from '../services/task.service';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';
import { AppError } from '../middleware/error.middleware';

export const createTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validate = CreateTaskDto.safeParse(req.body);
        if (!validate.success) {
            throw new AppError(validate.error.errors[0].message, 400);
        }
        const user = (req as any).user;
        const task = await taskService.createTask(validate.data, user.id);
        res.status(201).json(task);
    } catch (error) {
        next(error);
    }
};

export const getTasks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const tasks = await taskService.getTasks(req.query);
        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        const validate = UpdateTaskDto.safeParse(req.body);
        if (!validate.success) {
            throw new AppError(validate.error.errors[0].message, 400);
        }
        const task = await taskService.updateTask(id, validate.data);
        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        await taskService.deleteTask(id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};
