import { Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { AuthGuard } from 'src/auth/guard/auth.guard';

@UseGuards(AuthGuard)
@Controller('notification')
export class NotificationController {
    constructor(private notificationService: NotificationService) {}

    @Get()
    async getNotifications(@Req() req: any) {
        try{
            const notifications = await this.notificationService.getUserNotifications(req.user.id);
            return {message: 'Notifications retrieval successful.', notifications};
        }
        catch(error){
            console.log('Error during retrieving notifications:', error);
            throw error;
        }
    }

    @Patch(':notificationId/read')
    async markAsRead(@Req() req: any, @Param('notificationId') notificationId: string) {
        try{
            await this.notificationService.markAsRead(req.user.id, notificationId);
            return {message: 'Notification marked as read successfully.'};
        }
        catch(error){
            console.log('Error during marking notification as read:', error);
            throw error;
        }
    }
}
