import { Controller, Get, Param, Post, Req, UseGuards, Body, Patch, Delete } from '@nestjs/common';
import { CommentService } from './comment.service';
import { RolesGuard } from 'src/auth/guard/role.guard';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { GlobalRole, ProjectRole } from 'prisma/generated/enums';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';
import { Roles } from 'src/auth/guard/role.decorator';

@UseGuards(AuthGuard, RolesGuard)
@Controller()
export class CommentController {
    constructor(private commentService: CommentService) {}

    @Get('/issue/:issueId/comment')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER, ProjectRole.PROJECT_VIEWER)
    async getComments(@Param('issueId') issueId: string) {
        try{
            const comments = await this.commentService.getComments(issueId);
            return {message: 'Comments retrieval successful.', comments};
        }
        catch(error){
            console.log('Error during retrieving comments:', error);
            throw error;
        }
    }

    @Post('/issue/:issueId/comment')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER)
    async addComment(@Param('issueId') issueId: string, @Body() dto: CreateCommentDto, @Req() req: any) {
        try{
            const comment = await this.commentService.addComment(issueId, dto, req.user.id);
            return {message: 'Comment added successfully.', comment};
        }
        catch(error){
            console.log('Error during adding comment:', error);
            throw error;
        }
    }

    @Patch('/comment/:commentId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER)
    async updateComment(@Param('commentId') commentId: string, @Body() dto: UpdateCommentDto, @Req() req: any) {
        try{
            const comment = await this.commentService.updateComment(commentId, dto, req.user, req.projectRole);
            return {message: 'Comment updated successfully.', comment};
        }
        catch(error){
            console.log('Error during updating comment:', error);
            throw error;
        }
    }

    @Delete('/comment/:commentId')
    @Roles(GlobalRole.GLOBAL_ADMIN, ProjectRole.PROJECT_ADMIN, ProjectRole.PROJECT_MEMBER)
    async deleteComment(@Param('commentId') commentId: string, @Req() req: any) {
        try{
            await this.commentService.deleteComment(commentId, req.user);
            return {message: 'Comment deleted successfully.'};
        }
        catch(error){
            console.log('Error during deleting comment:', error);
            throw error;
        }
    }
}
