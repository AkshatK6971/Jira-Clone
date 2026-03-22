import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { NotificationModule } from 'src/notification/notification.module';
import { AuditlogModule } from 'src/auditlog/auditlog.module';

@Module({
  imports: [PrismaModule, JwtModule, NotificationModule, AuditlogModule],
  controllers: [CommentController],
  providers: [CommentService]
})
export class CommentModule {}
