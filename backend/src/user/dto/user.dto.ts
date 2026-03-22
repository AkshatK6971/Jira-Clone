import { IsEmail, IsOptional, IsString, IsUrl, Matches } from "class-validator";

export class UpdateUserDto {
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @IsOptional()
    email: string;

    @IsOptional()
    @IsString()
    @Matches(/^[^\s]+$/, { message: 'Name must be a single word with no spaces' })
    name: string;
}