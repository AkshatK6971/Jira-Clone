import { IsString, IsOptional, MinLength, IsEnum, IsNotEmpty, IsBoolean, IsEmail } from 'class-validator';
import { ProjectRole } from 'prisma/generated/browser';

export class CreateProjectDto {
  @IsString({ message: 'Project name must be a string' })
  @MinLength(3, { message: 'Project name must be at least 3 characters long' })
  @IsNotEmpty({ message: 'Project name is required' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  description?: string;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString({ message: 'Project name must be a string' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  description?: string;

  @IsOptional()
  @IsBoolean({ message: 'Archived must be a boolean value' })
  archived?: boolean;
}

export class AssignUserToProjectDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'User Email is required' })
  email: string;

  @IsEnum(ProjectRole, { message: 'Invalid project role' })
  role: ProjectRole;
}

export class DeleteUserFromProjectDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'User Email is required' })
  email: string;
}