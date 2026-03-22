import { Controller, Get, Param } from '@nestjs/common';
import { AuditlogService } from './auditlog.service';
import { GlobalRole, ProjectRole } from 'prisma/generated/client';
import { Roles } from 'src/auth/guard/role.decorator';

@Controller()
export class AuditlogController {
    constructor(private auditlogService: AuditlogService) {}

    @Get('/issue/:issueId/auditlogs')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getIssueAudit(@Param('issueId') issueId: string) {
        try{
            const auditLogs = await this.auditlogService.getIssueAuditLogs(issueId);
            return {message: 'Audit logs retrieval successful.', auditLogs};
        }
        catch(error){
            console.log('Error during retrieving audit logs:', error);
            throw error;
        }
    }
}
