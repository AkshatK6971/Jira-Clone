import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import bcrypt from 'bcrypt';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private jwtService: JwtService, private prisma: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request: Request = context.switchToHttp().getRequest();
        const response: Response = context.switchToHttp().getResponse();

        const accessToken = request.cookies['access_token'];
        const refreshToken = request.cookies['refresh_token'];

        if (!accessToken && !refreshToken) {
            throw new UnauthorizedException('Authentication required');
        }

        try {
            const payload = this.jwtService.verify(accessToken, {
                secret: process.env.JWT_ACCESS_SECRET,
            });

            request['user'] = payload;
            return true;
        } catch (err) {
            if (!refreshToken) {
                throw new UnauthorizedException('Session expired');
            }

            try {
                const refreshPayload = this.jwtService.verify(refreshToken, {
                    secret: process.env.JWT_REFRESH_SECRET,
                });

                const user = await this.prisma.user.findUnique({
                    where: { id: refreshPayload.id },
                });

                if (!user || bcrypt.compare(refreshToken, user.refreshToken) === false) {
                    throw new UnauthorizedException('Invalid refresh token');
                }

                const payload = { id: user.id, email: user.email, globalRole: user.globalRole };
                const newAccessToken = this.jwtService.sign(
                    payload,
                    {
                        secret: process.env.JWT_ACCESS_SECRET,
                        expiresIn: '15m',
                    },
                );

                const newRefreshToken = this.jwtService.sign(
                    payload,
                    {
                        secret: process.env.JWT_REFRESH_SECRET,
                        expiresIn: '7d',
                    },
                );

                const hashedToken = await bcrypt.hash(newRefreshToken, 10);
                await this.prisma.user.update({
                    where: { id: user.id },
                    data: { refreshToken: hashedToken },
                });

                const cookieOptions = {
                    httpOnly: true,
                    secure: true,
                    sameSite: 'strict' as const,
                };

                response.cookie('access_token', newAccessToken, cookieOptions);
                response.cookie('refresh_token', newRefreshToken, cookieOptions);

                request['user'] = {
                    id: user.id,
                    globalRole: user.globalRole,
                };

                return true;
            } catch {
                throw new UnauthorizedException('Invalid refresh token');
            }
        }
    }
}
