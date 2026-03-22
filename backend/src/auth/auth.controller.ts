import { Controller, Post, Get, Body, Res, Req, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { SignUpDto, LoginDto } from './dto/auth.dto';
import { AuthGuard } from './guard/auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Post('signup')
    async signUp(@Body() dto: SignUpDto) {
        try{
            const user = await this.authService.signUp(dto);
            const {hash, refreshToken, ...result} = user;
            return {message: 'User registered successfully.', user: result};
        }
        catch(error){
            console.error('Error during sign-up:', error);
            throw error;
        }
    }

    @Post('login')
    async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
        try{
            const {accessToken, refreshToken} = await this.authService.login(dto);
            const cookieOptions = {
                httpOnly: true,
                secure: true,
                sameSite: 'strict' as const,
            };
            response.cookie('access_token', accessToken, cookieOptions);
            response.cookie('refresh_token', refreshToken, cookieOptions);
            return { message: 'Login successful.' };
        }
        catch(error){
            console.error('Error during login:', error);
            throw error;
        }
    }

    @UseGuards(AuthGuard)
    @Get('logout')
    async logout(@Req() request: any, @Res({ passthrough: true }) response: Response) {
        try{
            const refreshToken = request.cookies['refresh_token'];
            if(refreshToken){
                await this.authService.logout(refreshToken);
            }

            response.clearCookie('access_token');
            response.clearCookie('refresh_token');
            return { message: 'Logout successful.' };
        }
        catch(error){
            console.log('Error during logout:', error);
            throw error;
        }
    }
}
