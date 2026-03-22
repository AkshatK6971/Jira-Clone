import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { ROLES_KEY } from './role.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector, private prisma: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()],
        );

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if(!user) throw new ForbiddenException('Unauthenticated')
        if (!requiredRoles) return true;
        if (requiredRoles.includes(user.globalRole)) return true;

        const projectId = await this.resolveProjectId(request);
        if(!projectId) throw new ForbiddenException('Project context not found');

        const membership = await this.prisma.projectUser.findUnique({
            where: {
            userId_projectId: {
                userId: user.id,
                projectId,
            },
            },
        });

        if (!membership) {
            throw new ForbiddenException('Not a project member');
        }
        request.projectRole = membership.role;
        request.projectId = projectId;

        if (!requiredRoles.includes(membership.role)) {
            throw new ForbiddenException('Insufficient project role');
        }

        return true;
    }

    private async resolveProjectId(request: Request): Promise<string | null> {
        const { projectId, boardId, columnId, issueId } = request.params as Record<string, string | undefined>;
        if (projectId) return projectId;

        if (boardId) {
            const board = await this.prisma.board.findUnique({
                where: { id: boardId },
                select: { projectId: true },
            });
            return board?.projectId || null;
        }

        if (columnId) {
            const column = await this.prisma.column.findUnique({
                where: { id: columnId },
                select: {
                    board: {
                        select: { projectId: true },
                    },
                }
            });
            return column?.board.projectId ?? null;
        }

        if (issueId) {
            const issue = await this.prisma.issue.findUnique({
                where: { id: issueId },
                select: {
                    board: {
                        select: { projectId: true },
                    },
                }
            });
            return issue?.board.projectId ?? null;
        }

        return null;
    }
}