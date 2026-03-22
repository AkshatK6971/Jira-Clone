import { Module } from '@nestjs/common';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [PrismaModule, JwtModule, NotificationModule],
  controllers: [ProjectController],
  providers: [ProjectService]
})
export class ProjectModule {}
