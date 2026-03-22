import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuditEventType } from 'prisma/generated/client';

@Injectable()
export class AuditlogService {
    constructor(private prisma: PrismaService) {}

    async logEvent(issueId: string, eventType: AuditEventType, changedById: string, oldValue?: string|null, newValue?: string|null){
        return await this.prisma.auditLog.create({
            data: {
                issueId,
                eventType,
                changedById,
                oldValue: oldValue ?? undefined,
                newValue: newValue ?? undefined,
            },
        });
    }

    async getIssueAuditLogs(issueId: string) {
        return await this.prisma.auditLog.findMany({
            where: { issueId },
            orderBy: { createdAt: 'desc' },
            include: {
                changedBy: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
    }
}
