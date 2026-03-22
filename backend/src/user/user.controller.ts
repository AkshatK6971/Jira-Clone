import { Controller, Get, UseGuards, Patch, Req, Body, NotFoundException, UploadedFile, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { AuthGuard } from 'src/auth/guard/auth.guard';
import { UpdateUserDto } from './dto/user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path/win32';
import { diskStorage } from 'multer';
import { Multer } from 'multer'

@Controller('user')
export class UserController {
    constructor(private userService: UserService) {}

    @UseGuards(AuthGuard)
    @Get('me')
    async getProfile(@Req() req: any) {
        try{
            const user = await this.userService.getProfile(req.user.id);
            if (!user) {
                throw new NotFoundException('User not found');
            }
            const {hash, refreshToken, ...result} = user;
            return {message: 'Profile retrieval successful.', user: result};
        }
        catch(error){
            console.log('Error during retrieving profile:', error);
            throw error;
        }
    }

    @UseGuards(AuthGuard)
    @Patch('me')
    @UseInterceptors(
        FileInterceptor("avatar", {
            storage: diskStorage({
                destination: './uploads',
                filename: (req, file, cb) => {
                    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
                    cb(null, unique + extname(file.originalname));
                },
            }),
            limits: { fileSize: 2 * 1024 * 1024 },
            fileFilter: (req, file, cb) => {
                if(!file.mimetype.startsWith('image/')){
                    return cb(new Error('Only image files are allowed!'), false);
                }
                cb(null, true);
            }
        })
    )
    async updateProfile(@Req() req: any, @Body() dto: UpdateUserDto, @UploadedFile() file?: Express.Multer.File){
        try{
            const user = await this.userService.updateProfile(req.user, dto, file);
            if (!user) {
                throw new NotFoundException('User not found');
            }
            const {hash, refreshToken, ...result} = user;
            return {message: 'Profile update successful.', user: result};
        }
        catch(error){
            console.log('Error during updating profile:', error);
            throw error;
        }
    }
}
