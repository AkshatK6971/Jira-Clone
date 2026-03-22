import { IsEmail, IsNotEmpty, IsString, IsStrongPassword, Matches } from "class-validator";

export class SignUpDto {
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @IsString()
    email: string;

    @IsString()
    @IsNotEmpty({ message: 'Name is required' })
    @Matches(/^[^\s]+$/, { message: 'Name must be a single word with no spaces' })
    name: string;

    @IsNotEmpty({ message: 'Password is required' })
    @IsString()
    @IsStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
    }, { message: 'Password must be at least 8 characters long and include uppercase, lowercase, number, and symbol' })
    password: string;
}

export class LoginDto {
    @IsEmail({}, { message: 'Please provide a valid email address' })
    @IsString()
    email: string;

    @IsNotEmpty({ message: 'Password is required' })
    @IsString()
    @IsStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
    }, { message: 'Password must be at least 8 characters long and include uppercase, lowercase, number, and symbol' })
    password: string;
}

