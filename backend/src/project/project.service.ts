import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto, AssignUserToProjectDto, DeleteUserFromProjectDto } from './dto/project.dto';
import { NotificationService } from 'src/notification/notification.service';
import { NotificationType } from 'prisma/generated/browser';
import { User } from 'prisma/generated/client';

@Injectable()
export class ProjectService {
    constructor(private prisma: PrismaService, private notificationService: NotificationService) {}

    async getProjectsForUser(user: User) {
        if(user.globalRole === 'GLOBAL_ADMIN'){
            const projects = await this.prisma.project.findMany({
                orderBy: { createdAt: 'desc' },
            });
            return projects;
        }

        const projects = await this.prisma.projectUser.findMany({
            where: { userId: user.id },
            include: { project: true },
            orderBy: { project: { createdAt: 'desc' } },
        });
        return projects.map(pu =>
            ({
            ...pu.project,
            role: pu.role
        }));
    }

    async getProjectDetails(projectId: string) {
        const project = await this.prisma.project.findUnique({
            where: { id: projectId },
            include: {
                boards: true,
            },
        });

        if (!project) {
            throw new NotFoundException('Project not found');
        }

        return project;
    }

    async createProject(dto: CreateProjectDto) {
        const project = await this.prisma.project.create({
            data: {
                name: dto.name,
                description: dto.description,
            },
        });
        return project;
    }

    async updateProject(projectId: string, dto: UpdateProjectDto) {
        const project = await this.prisma.project.update({
            where: { id: projectId },
            data: {
                name: dto.name,
                description: dto.description,
                archived: dto.archived,
            },
        });
        return project;
    }

    async deleteProject(projectId: string) {
        await this.prisma.project.delete({
            where: { id: projectId },
        });
    }

    async getProjectMembers(projectId: string) {
        const members = await this.prisma.projectUser.findMany({
            where: { projectId },
            include: { user: {
                select: { id: true, name: true, email: true }
            } },
        });
        return members.map(m => ({
            id: m.user.id,
            name: m.user.name,
            email: m.user.email,
            role: m.role ,
        }));
    }

    async assignUserToProject(projectId: string, dto: AssignUserToProjectDto) {
        const project = await this.prisma.project.findUnique({
            where: { id: projectId },
        });

        if (!project) {
            throw new NotFoundException('Project not found');
        }

        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const existingMembership = await this.prisma.projectUser.findUnique({
            where: {
                userId_projectId: {
                    userId: user.id,
                    projectId
                }
            }
        });

        if (existingMembership) {
            throw new ConflictException('User already assigned to this project');
        }

        await this.notificationService.createNotification(
            user.id,
            NotificationType.PROJECT_INVITE
        );

        return this.prisma.projectUser.create({
            data: {
                projectId,
                userId: user.id,
                role: dto.role
            }
        });
    }

    async removeUserFromProject(projectId: string, dto: DeleteUserFromProjectDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if(!user)
            throw new NotFoundException("User not found");

        const membership = await this.prisma.projectUser.findUnique({
            where: {
                userId_projectId: {
                    userId: user.id,
                    projectId
                }
            }
        });

        if (!membership) {
            throw new NotFoundException("User is not part of this project");
        }

        await this.prisma.projectUser.delete({
            where: {
                userId_projectId: {
                    userId: user.id,
                    projectId
                }
            }
        });
    }
}
