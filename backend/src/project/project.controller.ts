import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, Req } from '@nestjs/common';
import { ProjectService } from './project.service';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { RolesGuard } from 'src/auth/guard/role.guard';
import { Roles } from 'src/auth/guard/role.decorator';
import { GlobalRole, ProjectRole } from '../../prisma/generated/client';
import { CreateProjectDto, UpdateProjectDto, AssignUserToProjectDto, DeleteUserFromProjectDto } from './dto/project.dto';

@UseGuards(AuthGuard, RolesGuard)
@Controller('project')
export class ProjectController {
    constructor(private projectService: ProjectService) {}

    @Get()
    async getProjects(@Req() req: any) {
        try{
            const projects = await this.projectService.getProjectsForUser(req.user);
            return {message: 'Projects fetched successfully', projects};
        }
        catch(error){
            console.error('Error fetching projects for user:', error);
            throw error;
        }
    }

    @Get(':projectId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_VIEWER, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_ADMIN)
    async getProjectDetails(@Param('projectId') projectId: string) {
        try{
            const project = await this.projectService.getProjectDetails(projectId);
            return {message: 'Project details fetched successfully', project};
        }
        catch(error){
            console.error('Error fetching project details:', error);
            throw error;
        }
    }

    @Post()
    @Roles(GlobalRole.GLOBAL_ADMIN)
    async createProject(@Body() dto: CreateProjectDto, @Req() req: any) {
        try{
            const project = await this.projectService.createProject(dto);
            return {message: 'Project created successfully', project};
        }
        catch(error){
            console.error('Error creating project:', error);
            throw error;
        }
    }

    @Patch(':projectId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async updateProject(@Param('projectId') projectId: string, @Body() dto: UpdateProjectDto) {
        try{
            const project = await this.projectService.updateProject(projectId, dto);
            return {message: 'Project updated successfully', project};
        }
        catch(error){
            console.error('Error updating project:', error);
            throw error;
        }
    }

    @Delete(':projectId')
    @Roles(GlobalRole.GLOBAL_ADMIN)
    async deleteProject(@Param('projectId') projectId: string) {
        try{
            await this.projectService.deleteProject(projectId);
            return {message: 'Project deleted successfully'};
        }
        catch(error){
            console.error('Error deleting project:', error);
            throw error;
        }
    }

    @Get(':projectId/member')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER)
    async getProjectMembers(@Param('projectId') projectId: string) {
        try{
            const members = await this.projectService.getProjectMembers(projectId);
            return {message: 'Project members fetched successfully', members};
        }
        catch(error){
            console.error('Error fetching project members:', error);
            throw error;
        }
    }

    @Post(':projectId/member')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async assignUserToProject(@Param('projectId') projectId: string, @Body() dto: AssignUserToProjectDto) {
        try{
            const projectUser = await this.projectService.assignUserToProject(projectId, dto);
            return {message: 'User assigned to project successfully', projectUser};
        }
        catch(error){
            console.error('Error assigning user to project:', error);
            throw error;
        }
    }

    @Delete(':projectId/member')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async removeUserFromProject(@Param('projectId') projectId: string, @Body() dto: DeleteUserFromProjectDto) {
        try{
            await this.projectService.removeUserFromProject(projectId, dto);
            return {message: 'User removed from project successfully'};
        }
        catch(error){
            console.error('Error removing user from project:', error);
            throw error;
        }
    }
}