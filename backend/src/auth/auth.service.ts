import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SignUpDto, LoginDto } from './dto/auth.dto';
import { PrismaService } from '../prisma/prisma.service';
import bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(private jwtService: JwtService, private prisma: PrismaService) {}

    async signUp(dto: SignUpDto) {
        const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (existingUser) {
            throw new ConflictException('Email already exists.');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        return await this.prisma.user.create({
            data: {
                email: dto.email,
                name: dto.name,
                hash: hashedPassword,
            },
        });
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (!user) {
            throw new UnauthorizedException('Invalid credentials.');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.hash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials.');
        }

        const payload = { id: user.id, email: user.email, globalRole: user.globalRole };
        const accessToken = this.jwtService.sign(payload, { secret: process.env.JWT_ACCESS_SECRET, expiresIn: '15m' });
        const refreshToken = this.jwtService.sign(payload, { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' });

        const hashedToken = await bcrypt.hash(refreshToken, 10);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: hashedToken },
        });

        return {accessToken, refreshToken};
    }

    async logout(refreshToken: string) {
        const payload = this.jwtService.verify(refreshToken, { secret: process.env.JWT_REFRESH_SECRET });
        await this.prisma.user.update({
            where: { id: payload.id },
            data: { refreshToken: null },
        });
    }
}
