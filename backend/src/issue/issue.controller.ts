import { Controller, Param, UseGuards, Get, Post, Patch, Delete, Body, Req } from '@nestjs/common';
import { IssueService } from './issue.service';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { RolesGuard } from 'src/auth/guard/role.guard';
import { Roles } from 'src/auth/guard/role.decorator';
import { GlobalRole, ProjectRole } from 'prisma/generated/enums';
import { CreateIssueDto, UpdateIssueDto } from './dto/issue.dto';

@UseGuards(AuthGuard, RolesGuard)
@Controller()
export class IssueController {
    constructor(private issueService: IssueService) {}

    @Get('/column/:columnId/issue')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getColumnIssues(@Param('columnId') columnId: string) {
        try{
            const issues = await this.issueService.getColumnIssues(columnId);
            return {message: 'Issues retrieval successful.', issues};
        }
        catch(error){
            console.log('Error during retrieving issues:', error);
            throw error;
        }
    }

    @Get('/board/:boardId/story')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getBoardStories(@Param('boardId') boardId: string) {
        try{
            const stories = await this.issueService.getBoardStories(boardId);
            return {message: 'Stories retrieval successful.', stories};
        }
        catch(error){
            console.log('Error during retrieving stories:', error);
            throw error;
        }
    }

    @Get('/issue/:issueId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getIssue(@Param('issueId') issueId: string, @Req() request: any) {
        try{
            const {issue, role} = await this.issueService.getIssue(issueId, request.user.id);
            return {message: 'Issue retrieval successful.', issue, role};
        }
        catch(error){
            console.log('Error during retrieving issue:', error);
            throw error;
        }
    }

    @Post('/column/:columnId/issue')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER)
    async createIssue(@Param('columnId') columnId: string, @Body() dto: CreateIssueDto, @Req() request: any) {
        try{
            const issue = await this.issueService.createIssue(columnId, dto, request.user.id, request.user.globalRole, request.projectRole, request.projectId);
            return {message: 'Issue creation successful.', issue};
        }
        catch(error){
            console.log('Error during creating issue:', error);
            throw error;
        }
    }

    @Post('/board/:boardId/story')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async createStory(@Param('boardId') boardId: string, @Body() dto: CreateIssueDto, @Req() request: any) {
        try{
            const story = await this.issueService.createStory(boardId, dto, request.user.id);
            return {message: 'Story creation successful.', story};
        }
        catch(error){
            console.log('Error during creating story:', error);
            throw error;
        }
    }

    @Patch('/issue/:issueId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER)
    async updateIssue(@Param('issueId') issueId: string, @Body() dto: UpdateIssueDto, @Req() request: any) {
        try{
            const issue = await this.issueService.updateIssue(issueId, dto, request.user.id, request.user.globalRole, request.projectRole, request.projectId);
            return {message: 'Issue update successful.', issue};
        }
        catch(error){
            console.log('Error during updating issue:', error);
            throw error;
        }
    }

    @Delete('/issue/:issueId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async deleteIssue(@Param('issueId') issueId: string) {
        try{
            await this.issueService.deleteIssue(issueId);
            return {message: 'Issue deletion successful.'};
        }
        catch(error){
            console.log('Error during deleting issue:', error);
            throw error;
        }
    }
}
