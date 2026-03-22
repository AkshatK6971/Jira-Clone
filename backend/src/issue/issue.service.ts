import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateIssueDto, UpdateIssueDto } from './dto/issue.dto';
import { AuditEventType, GlobalRole, IssueType, NotificationType, ProjectRole } from 'prisma/generated/enums';
import { NotificationService } from 'src/notification/notification.service';
import { AuditlogService } from '../auditlog/auditlog.service';

@Injectable()
export class IssueService {
    constructor(private prisma: PrismaService, private notificationService: NotificationService, private auditlogService: AuditlogService) {}

    async getColumnIssues(columnId: string) {
        return await this.prisma.issue.findMany({
            where: { columnId },
        });
    }

    async getIssue(issueId: string, userId: string) {
        const issue = await this.prisma.issue.findUnique({
            where: { id: issueId },
            include: {
                children: true,
                parent: true,
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                board: {
                    select: {
                        project: {
                            select: {
                                id: true,
                            }
                        }
                    }
                },
            },
        });

        if(!issue) {
            throw new NotFoundException('Issue not found.');
        }

        const membership = await this.prisma.projectUser.findUnique({
            where: {
                userId_projectId: {
                    userId,
                    projectId: issue.board?.project?.id,
                },
            },
            select: {
                role: true,
            }
        });

        return {issue, role: membership?.role || null};
    }

    async getBoardStories(boardId: string) {
        return await this.prisma.issue.findMany({
            where: { boardId, type: IssueType.STORY },
        });
    }

    async createIssue(columnId: string, dto: CreateIssueDto, userId: string, globalRole: GlobalRole, projectRole: ProjectRole, projectId: string) {
        if(dto.type === IssueType.STORY){
            throw new BadRequestException('Use the story creation endpoint to create a story.');
        }

        const column = await this.prisma.column.findUnique({ 
            where: { id: columnId },
            select: { boardId: true },
        });

        if(!column)
            throw new NotFoundException('Column not found.');
        await this.validateWipLimit(columnId);

        if(dto.parentId){
            const parent = await this.prisma.issue.findUnique({ where: { id: dto.parentId } });
            if(!parent)
                throw new NotFoundException('Parent issue not found.');

            if(parent.type !== IssueType.STORY){
                throw new BadRequestException('Parent issue must be a story.');
            }

            if(parent.boardId !== column.boardId){
                throw new BadRequestException('Parent issue must be on the same board as the column.');
            }
        }

        if(dto.assignedToId){
            if(projectRole !== ProjectRole.PROJECT_ADMIN && globalRole !== GlobalRole.GLOBAL_ADMIN){
                throw new BadRequestException('Only project admins or global admins can assign issues.');
            }

            const member = await this.prisma.projectUser.findFirst({
                where: {
                    userId: dto.assignedToId,
                    projectId,
                },
            });

            if(!member || member.role === ProjectRole.PROJECT_VIEWER){
                throw new BadRequestException('Assignee must be a member of the project.');
            }
        }

        const data: any = {...dto};
        if (dto.dueDate !== undefined) {
            data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
        }

        const issue = await this.prisma.issue.create({
            data: {
                ...data,
                columnId,
                createdById: userId,
                boardId: column.boardId,
            },
        });

        if (dto.assignedToId){
            await this.notificationService.createNotification(
                dto.assignedToId,
                NotificationType.ISSUE_ASSIGNED,
                issue.id
            );
        }

        return issue;
    }

    async createStory(boardId: string, dto: CreateIssueDto, userId: string) {
        if(dto.type !== IssueType.STORY){
            throw new BadRequestException('Only issues of type story can be created with this endpoint.');
        }

        const board = await this.prisma.board.findUnique({ where: { id: boardId } });
        if(!board)
            throw new NotFoundException('Board not found.');

        const data: any = {...dto};
        if (dto.dueDate !== undefined) {
            data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
        }

        return await this.prisma.issue.create({
            data: {
                ...data,
                boardId,
                columnId: null,
                parentId: null,
                createdById: userId,
            },
        });
    }

    async updateIssue(issueId: string, dto: UpdateIssueDto, userId: string, globalRole: GlobalRole, projectRole: ProjectRole, projectId: string) {
        const issue = await this.prisma.issue.findUnique({ 
            where: { id: issueId },
            include: { column: true },
        });

        if(!issue) {
            throw new NotFoundException('Issue not found.');
        }
        if(issue.type === IssueType.STORY && dto.columnId !== undefined){
            throw new BadRequestException('Stories cannot be assigned to columns.');
        }

        if(dto.assignedToId !== undefined){
            const isAdmin = projectRole === ProjectRole.PROJECT_ADMIN || globalRole === GlobalRole.GLOBAL_ADMIN;
            if(!isAdmin){
                throw new BadRequestException('Only project admins or global admins can change issue assignee.');
            }
        }

        if(dto.parentId){
            if(issue.type === IssueType.STORY){
                throw new BadRequestException('Stories cannot have a parent issue.');
            }

            const parent = await this.prisma.issue.findUnique({ where: { id: dto.parentId } });
            if(!parent)
                throw new NotFoundException('Parent issue not found.');

            if(parent.type !== IssueType.STORY){
                throw new BadRequestException('Parent issue must be a story.');
            }

            if(parent.boardId !== issue.boardId){
                throw new BadRequestException('Parent issue must be on the same board as the issue.');
            }
        }

        if(dto.assignedToId && dto.assignedToId !== issue.assignedToId){
            const member = await this.prisma.projectUser.findFirst({
                where: {
                    userId: dto.assignedToId,
                    projectId,
                },
            });

            if(!member || member.role === ProjectRole.PROJECT_VIEWER){
                throw new BadRequestException('Assignee must be a member of the project.');
            }

            await this.auditlogService.logEvent(
                issueId,
                AuditEventType.ASSIGNEE_CHANGED,
                userId,
                issue.assignedToId,
                dto.assignedToId
            );

            await this.notificationService.createNotification(
                dto.assignedToId,
                NotificationType.ISSUE_ASSIGNED,
                issueId
            );
        }

        if(dto.columnId && dto.columnId !== issue.columnId){
            await this.validateWipLimit(dto.columnId);
            const targetColumn = await this.prisma.column.findUnique({ where: { id: dto.columnId } });
            if(!targetColumn || !issue.column || targetColumn.position < issue.column.position){
                throw new BadRequestException("Cannot move issue backwards in workflow");
            }

            await this.auditlogService.logEvent(
                issueId,
                AuditEventType.STATUS_CHANGED,
                userId,
                issue.columnId,
                dto.columnId
            );

            if(issue.assignedToId){
                await this.notificationService.createNotification(
                    issue.assignedToId,
                    NotificationType.ISSUE_STATUS_CHANGED,
                    issueId,
                );
            }
        }

        if(issue.type === IssueType.STORY && dto.assignedToId){
            await this.prisma.issue.updateMany({
                where: { parentId: issueId },
                data: { assignedToId: dto.assignedToId },
            });
            const childIssues = await this.prisma.issue.findMany({ where: { parentId: issueId }, select: { id: true } });

            for(const child of childIssues){
                await this.auditlogService.logEvent(
                    child.id,
                    AuditEventType.ASSIGNEE_CHANGED,
                    userId,
                    issue.assignedToId,
                    dto.assignedToId
                );

                await this.notificationService.createNotification(
                    dto.assignedToId,
                    NotificationType.ISSUE_ASSIGNED,
                    child.id
                );
            }
        }

        const data: any = { ...dto };
        if (dto.resolve !== undefined) {
            data.resolvedAt = dto.resolve ? new Date() : null;
            delete data.resolve;
        }

        if (dto.close !== undefined) {
            data.closedAt = dto.close ? new Date() : null;
            delete data.close;
        }

        if (dto.dueDate !== undefined) {
            data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
        }

        return this.prisma.issue.update({
            where: { id: issueId },
            data,
        });
    }

    async deleteIssue(issueId: string) {
        await this.prisma.issue.delete({ where: { id: issueId } });
    }

    private async validateWipLimit(columnId: string) {
        const column = await this.prisma.column.findUnique({
            where: { id: columnId },
            select: { wipLimit: true },
        });

        if (!column) {
            throw new NotFoundException('Column not found');
        }

        const activeIssuesCount = await this.prisma.issue.count({
            where: {
                columnId,
                type: { in: ['TASK', 'BUG'] },
            },
        });

        if (activeIssuesCount >= column.wipLimit) {
            throw new BadRequestException('WIP limit exceeded for this column');
        }
    }
}
