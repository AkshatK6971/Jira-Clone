import { Module } from '@nestjs/common';
import { IssueController } from './issue.controller';
import { IssueService } from './issue.service';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from 'src/prisma/prisma.module';
import { NotificationModule } from 'src/notification/notification.module';
import { AuditlogModule } from 'src/auditlog/auditlog.module';

@Module({
  imports: [JwtModule, PrismaModule, NotificationModule, AuditlogModule],
  controllers: [IssueController],
  providers: [IssueService]
})
export class IssueModule {}
