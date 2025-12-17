import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';

export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.id;
        const notifications = await prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json(notifications);
    } catch (error) {
        next(error);
    }
};

export const markRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = (req as any).user.id;
        const { id } = req.params;
        const notification = await prisma.notification.updateMany({
            where: { id, userId },
            data: { isRead: true },
        });
        res.status(200).json(notification);
    } catch (error) {
        next(error);
    }
};
