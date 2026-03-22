import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType } from 'prisma/generated/enums';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NotificationService {
    constructor(private prisma: PrismaService) {}

    async createNotification(userId: string, type: NotificationType, issueId?: string) {
        return await this.prisma.notification.create({
            data: {
                userId,
                type,
                issueId,
            },
        });
    }

    async getUserNotifications(userId: string) {
        return await this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            include: {issue: {select: {id: true, title: true}}},
        });
    }

    async markAsRead(userId: string, notificationId: string) {
        const notification = await this.prisma.notification.findUnique({ where: { id: notificationId, userId } });
        if (!notification) {
            throw new NotFoundException('Notification not found');
        }
        return await this.prisma.notification.update({
            where: { id: notificationId },
            data: { isRead: true, readAt: new Date() },
        });
    }
}
