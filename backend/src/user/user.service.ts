import { ConflictException, Injectable } from '@nestjs/common';
import { User } from 'prisma/generated/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}

    async getProfile(userId: string) {
        return await this.prisma.user.findUnique({ where: { id: userId } });
    }

    async updateProfile(user: User, dto: UpdateUserDto, file?: Express.Multer.File) {
        const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (existingUser && existingUser.id !== user.id) {
            throw new ConflictException('Email is already in use by another account');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: user.id },
            data: {
                name: dto.name,
                email: dto.email,
                avatarUrl: file ? `/uploads/${file.filename}` : undefined,
            },
        });
        return updatedUser;
    }
}
