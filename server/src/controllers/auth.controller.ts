import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { LoginDto, RegisterDto, UpdateProfileDto } from '../dto/auth.dto';
import { AppError } from '../middleware/error.middleware';

export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validate = RegisterDto.safeParse(req.body);
        if (!validate.success) {
            throw new AppError(validate.error.errors[0].message, 400);
        }
        const { user, token } = await authService.register(validate.data);

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        res.status(201).json({ user });
    } catch (error) {
        next(error);
    }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validate = LoginDto.safeParse(req.body);
        if (!validate.success) {
            throw new AppError(validate.error.errors[0].message, 400);
        }
        const { user, token } = await authService.login(validate.data);

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        res.status(200).json({ user });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ user: (req as any).user });
};

export const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await authService.getAllUsers();
        res.status(200).json(users);
    } catch (error) {
        next(error);
    }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validate = UpdateProfileDto.safeParse(req.body);
        if (!validate.success) {
            throw new AppError(validate.error.errors[0].message, 400);
        }
        const userId = (req as any).user.id;
        const user = await authService.updateProfile(userId, validate.data);
        res.status(200).json({ user });
    } catch (error) {
        next(error);
    }
};
