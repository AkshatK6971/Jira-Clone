import { Module } from '@nestjs/common';
import { AuditlogService } from './auditlog.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuditlogController } from './auditlog.controller';

@Module({
  imports: [PrismaModule],
  providers: [AuditlogService],
  exports: [AuditlogService],
  controllers: [AuditlogController],
})
export class AuditlogModule {}
