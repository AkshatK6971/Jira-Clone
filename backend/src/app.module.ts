import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { ProjectModule } from './project/project.module';
import { BoardModule } from './board/board.module';
import { ColumnModule } from './column/column.module';
import { IssueModule } from './issue/issue.module';
import { CommentModule } from './comment/comment.module';
import { NotificationModule } from './notification/notification.module';
import { AuditlogModule } from './auditlog/auditlog.module';

@Module({
  imports: [AuthModule, PrismaModule, UserModule, ProjectModule, BoardModule, ColumnModule, IssueModule, CommentModule, NotificationModule, AuditlogModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
