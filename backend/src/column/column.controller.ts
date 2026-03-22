import { Controller, Delete, Get, Param, Post, Patch, Body, UseGuards } from '@nestjs/common';
import { ColumnService } from './column.service';
import { GlobalRole, ProjectRole } from 'prisma/generated/enums';
import { Roles } from 'src/auth/guard/role.decorator';
import { CreateColumnDto, UpdateColumnDto } from './dto/column.dto';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { RolesGuard } from 'src/auth/guard/role.guard';

@UseGuards(AuthGuard, RolesGuard)
@Controller()
export class ColumnController {
    constructor(private columnService: ColumnService) {}

    @Get('/board/:boardId/column')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getColumns(@Param('boardId') boardId: string) {
        try{
            const columns = await this.columnService.getColumns(boardId);
            return {message: 'Columns fetched successfully', columns};
        }
        catch(error){
            console.error('Error fetching columns:', error);
            throw error;
        }
    }

    @Get('/column/:columnId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getColumnDetails(@Param('columnId') columnId: string) {
        try{
            const column = await this.columnService.getColumnDetails(columnId);
            return {message: 'Column details fetched successfully', column};
        }
        catch(error){
            console.error('Error fetching column details:', error);
            throw error;
        }
    }

    @Post('/board/:boardId/column')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async createColumn(@Param('boardId') boardId: string, @Body() dto: CreateColumnDto) {
        try{
            const column = await this.columnService.createColumn(boardId, dto);
            return {message: 'Column created successfully', column};
        }
        catch(error){
            console.error('Error creating column:', error);
            throw error;
        }
    }

    @Patch('/column/:columnId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async updateColumn(@Param('columnId') columnId: string, @Body() dto: UpdateColumnDto) {
        try{
            const column = await this.columnService.updateColumn(columnId, dto);
            return {message: 'Column updated successfully', column};
        }
        catch(error){
            console.error('Error updating column:', error);
            throw error;
        }
    }

    @Delete('/column/:columnId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async deleteColumn(@Param('columnId') columnId: string) {
        try{
            await this.columnService.deleteColumn(columnId);
            return {message: 'Column deleted successfully'};
        }
        catch(error){
            console.error('Error deleting column:', error);
            throw error;
        }
    }
}
