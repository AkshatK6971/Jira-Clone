import { Controller, Get, Param, UseGuards, Body, Post, Patch, Delete, Req } from '@nestjs/common';
import { BoardService } from './board.service';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { RolesGuard } from 'src/auth/guard/role.guard';
import { GlobalRole, ProjectRole } from 'prisma/generated/browser';
import { Roles } from 'src/auth/guard/role.decorator';
import { CreateBoardDto, UpdateBoardDto } from './dto/board.dto';

@UseGuards(AuthGuard, RolesGuard)
@Controller()
export class BoardController {
    constructor(private boardService: BoardService) {}

    @Get('/project/:projectId/board')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_VIEWER, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_ADMIN)
    async getBoards(@Param('projectId') projectId: string) {
        try{
            const boards = await this.boardService.getBoardsForProject(projectId);
            return {message: 'Boards fetched successfully', boards};
        }
        catch(error){
            console.error('Error fetching boards for project:', error);
            throw error;
        }
    }

    @Get('/board/:boardId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_VIEWER, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_ADMIN)
    async getBoardDetails(@Param('boardId') boardId: string, @Req() req: any) {
        try{
            const {board, role} = await this.boardService.getBoardDetails(boardId, req.user.id);
            return {message: 'Board details fetched successfully', board, role};
        }
        catch(error){
            console.error('Error fetching board details:', error);
            throw error;
        }
    }

    @Post('/project/:projectId/board')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async createBoard(@Param('projectId') projectId: string, @Body() dto: CreateBoardDto) {
        try{
            const board = await this.boardService.createBoard(projectId, dto);
            return {message: 'Board created successfully', board};
        }
        catch(error){
            console.error('Error creating board:', error);
            throw error;
        }
    }

    @Patch('/board/:boardId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async updateBoard(@Param('boardId') boardId: string, @Body() dto: UpdateBoardDto) {
        try{
            const board = await this.boardService.updateBoard(boardId, dto);
            return {message: 'Board updated successfully', board};
        }
        catch(error){
            console.error('Error updating board:', error);
            throw error;
        }
    }

    @Delete('/board/:boardId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN)
    async deleteBoard(@Param('boardId') boardId: string) {
        try{
            await this.boardService.deleteBoard(boardId);
            return {message: 'Board deleted successfully'};
        }
        catch(error){
            console.error('Error deleting board:', error);
            throw error;
        }
    }
}