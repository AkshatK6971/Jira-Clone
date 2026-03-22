import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBoardDto } from './dto/board.dto';

@Injectable()
export class BoardService {
    constructor(private prisma: PrismaService) {}

    async getBoardsForProject(projectId: string) {
        const boards = await this.prisma.board.findMany({
            where: { projectId },
            orderBy: { createdAt: 'desc' },
        });
        return boards;
    }

    async getBoardDetails(boardId: string, userId: string) {
        const board = await this.prisma.board.findFirst({
            where: { id: boardId },
            include: {
                columns: {
                    orderBy: { position: 'asc' },
                    include: {
                        issues: {
                            include: {
                                parent: {
                                    include: {
                                        assignedTo: {
                                            select: {
                                                id: true,
                                                name: true,
                                            },
                                        },
                                    },
                                },
                                assignedTo: {
                                    select: {
                                        id: true,
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!board) {
            throw new NotFoundException('Board not found');
        }

        const membership = await this.prisma.projectUser.findUnique({
            where: {
                userId_projectId: {
                    userId,
                    projectId: board.projectId,
                },
            },
            select: {
                role: true,
            },
        });

        return {board, role: membership?.role || null};
    }

    async createBoard(projectId: string, dto: CreateBoardDto) {
        const defaultColumns = ['To Do', 'In Progress', 'Review', 'Done'];

        const board = await this.prisma.$transaction(async (tx) => {
            const createdBoard = await tx.board.create({
                data: {
                    name: dto.name,
                    projectId,
                },
            });

            await tx.column.createMany({
                data: defaultColumns.map((name, index) => ({
                    name,
                    position: index + 1,
                    boardId: createdBoard.id,
                })),
            });

            return createdBoard;
        });

        return board;
    }

    async updateBoard(boardId: string, dto: CreateBoardDto) {
        const board = await this.prisma.board.findUnique({ where: { id: boardId } });
        if (!board) {
            throw new NotFoundException('Board not found');
        }

        return await this.prisma.board.update({
            where: { id: boardId },
            data: {
                name: dto.name,
            },
        });
    }

    async deleteBoard(boardId: string) {
        const board = await this.prisma.board.findUnique({ where: { id: boardId } });
        if (!board) {
            throw new NotFoundException('Board not found');
        }

        await this.prisma.board.delete({
            where: { id: boardId },
        });
    }
}
