import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateColumnDto, UpdateColumnDto } from './dto/column.dto';

@Injectable()
export class ColumnService {
    constructor(private prisma: PrismaService) {}

    async getColumns(boardId: string) {
        return await this.prisma.column.findMany({
            where: { boardId },
        });
    }

    async getColumnDetails(columnId: string) {
        const column = await this.prisma.column.findFirst({
            where: {
                id: columnId,
            },
            orderBy: { position: 'asc' },
            include: {
                issues: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!column) {
            throw new NotFoundException('Column not found');
        }

        return column;
    }

    async createColumn(boardId: string, dto: CreateColumnDto) {
        const lastColumn = await this.prisma.column.findFirst({
            where: { boardId },
            orderBy: { position: "desc" }
        });

        const position = lastColumn ? lastColumn.position + 1 : 1;

        return await this.prisma.column.create({
            data: {
                name: dto.name,
                wipLimit: dto.wipLimit,
                position,
                boardId,
            },
        });
    }

    async updateColumn(columnId: string, dto: UpdateColumnDto) {
        return this.prisma.$transaction(async (tx) => {
            const column = await tx.column.findUnique({
                where: { id: columnId }
            });

            if(!column) {
                throw new NotFoundException("Column not found");
            }

            if (dto.wipLimit !== undefined) {
                const issueCount = await tx.issue.count({
                    where: { columnId }
                });

                if (issueCount > dto.wipLimit) {
                    throw new BadRequestException(`Cannot set WIP limit to ${dto.wipLimit}. Column currently has ${issueCount} issues.`);
                }
            }

            if (dto.position !== undefined && dto.position !== column.position) {
                const newPosition = dto.position;
                const oldPosition = column.position;
                await tx.column.update({
                    where: { id: columnId },
                    data: { position: 0 }
                });

                if (newPosition > oldPosition) {
                    await tx.column.updateMany({
                    where: {
                        boardId: column.boardId,
                        position: {
                        gt: oldPosition,
                        lte: newPosition
                        }
                    },
                    data: {
                        position: { decrement: 1 }
                    }
                    });

                } else {
                    await tx.column.updateMany({
                    where: {
                        boardId: column.boardId,
                        position: {
                        gte: newPosition,
                        lt: oldPosition
                        }
                    },
                    data: {
                        position: { increment: 1 }
                    }
                    });
                }

                await tx.column.update({
                    where: { id: columnId },
                    data: { position: newPosition }
                });
            }

            return tx.column.update({
                where: { id: columnId },
                data: {
                    ...(dto.name && { name: dto.name }),
                    ...(dto.wipLimit !== undefined && { wipLimit: dto.wipLimit })
                }
            });
        });
    }

    async deleteColumn(columnId: string) {
        return this.prisma.$transaction(async (tx) => {
            const column = await tx.column.delete({
                where: { id: columnId }
            });

            if(column) {
                await tx.column.updateMany({
                    where: {
                        boardId: column.boardId,
                        position: { gt: column.position }
                    },
                    data: {
                        position: { decrement: 1 }
                    }
                });
            }

            return column;
        });
    }
}
