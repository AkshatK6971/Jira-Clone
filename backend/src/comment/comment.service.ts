import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';
import { AuditEventType, IssueType, NotificationType } from 'prisma/generated/enums';
import { User } from 'prisma/generated/client';
import { NotificationService } from 'src/notification/notification.service';
import { AuditlogService } from 'src/auditlog/auditlog.service';

@Injectable()
export class CommentService {
    constructor(private prisma: PrismaService, private notificationService: NotificationService, private auditlogService: AuditlogService) {}

    async getComments(issueId: string) {
        return await this.prisma.comment.findMany({
            where: { issueId },
            orderBy: { createdAt: 'asc' },
            include: { createdBy: { select: { id: true, name: true } } },
        });
    }

    async addComment(issueId: string, dto: CreateCommentDto, userId: string) {
        const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
        if (!issue) {
            throw new NotFoundException('Issue not found');
        }

        if(issue.type === IssueType.STORY)
            throw new BadRequestException('Comments cannot be added to Story type issues.');

        if(issue.assignedToId && issue.assignedToId !== userId){
            await this.notificationService.createNotification(
                issue.assignedToId,
                NotificationType.COMMENT_ADDED,
                issueId,
            );
        }

        const mentioned = this.extractMentions(dto.content);
        if(mentioned.length > 0){
            const users = await this.prisma.user.findMany({
                where: { name: { in: mentioned } },
                select: { id: true },
            });

            for(const user of users){
                if(user.id !== userId){
                    await this.notificationService.createNotification(
                        user.id,
                        NotificationType.COMMENT_MENTION,
                        issueId,
                    );
                }
            }
        }

        await this.auditlogService.logEvent(
            issueId,
            AuditEventType.COMMENT_CREATED,
            userId,
            null,
            dto.content
        );

        return await this.prisma.comment.create({
            data: {
                content: dto.content,
                issueId,
                createdById: userId,
            },
        });
    }

    async updateComment(commentId: string, dto: UpdateCommentDto, authUser: User, projectRole: string) {
        const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        if(authUser.globalRole !== 'GLOBAL_ADMIN' && projectRole !== "PROJECT_ADMIN"  && comment.createdById !== authUser.id) {
            throw new BadRequestException('You can only edit your own comments.');
        }

        const oldMentions = this.extractMentions(comment.content);
        const newMentions = this.extractMentions(dto.content);
        const newlyAddedMentions = newMentions.filter((username) => !oldMentions.includes(username));

        if(newlyAddedMentions.length){
            const users = await this.prisma.user.findMany({
                where: { name: { in: newlyAddedMentions } },
                select: { id: true },
            });

            for(const user of users){
                if(user.id !== authUser.id){
                    await this.notificationService.createNotification(
                        user.id,
                        NotificationType.COMMENT_MENTION,
                        comment.issueId,
                    );
                }
            }
        }

        await this.auditlogService.logEvent(
            comment.issueId,
            AuditEventType.COMMENT_UPDATED,
            authUser.id,
            comment.content,
            dto.content
        );

        return await this.prisma.comment.update({
            where: { id: commentId },
            data: { content: dto.content },
        });
    }

    async deleteComment(commentId: string, user: User) {
        const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        const isOwner = comment.createdById === user.id;
        const isAdmin = user.globalRole === 'GLOBAL_ADMIN';

        if (!isOwner && !isAdmin) {
            throw new BadRequestException('You can only delete your own comments.');
        }

        await this.auditlogService.logEvent(
            comment.issueId,
            AuditEventType.COMMENT_DELETED,
            user.id,
            comment.content,
            null
        );

        await this.prisma.comment.delete({ where: { id: commentId } });
    }

    private extractMentions(content: string): string[] {
        const regex = /(?:^|\s)@([a-zA-Z0-9_]+)\b/g;
        const matches = [...content.matchAll(regex)];
        return [...new Set(matches.map((m) => m[1]))];
    }
}
