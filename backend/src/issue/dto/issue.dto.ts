import { IsEnum, IsOptional, IsString, IsUUID, IsDateString, IsBoolean, IsNotEmpty } from 'class-validator';
import { IssueType, Priority } from 'prisma/generated/enums';

export class CreateIssueDto {
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title is required' })
  title: string;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  description?: string;

  @IsEnum(IssueType, { message: 'Invalid issue type' })
  type: IssueType;

  @IsEnum(Priority, { message: 'Invalid priority level' })
  priority: Priority;

  @IsOptional()
  @IsUUID(undefined, { message: 'Parent ID must be a valid UUID' })
  parentId?: string;

  @IsOptional()
  @IsUUID(undefined, { message: 'Assigned user ID must be a valid UUID' })
  assignedToId?: string;

  @IsNotEmpty()
  @IsDateString({}, { message: 'Due date must be a valid date string' })
  dueDate?: string;
}

export class UpdateIssueDto {
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  description?: string;

  @IsOptional()
  @IsEnum(Priority, { message: 'Invalid priority level' })
  priority?: Priority;

  @IsOptional()
  @IsUUID(undefined, { message: 'Parent ID must be a valid UUID' })
  parentId?: string | null;

  @IsOptional()
  @IsUUID(undefined, { message: 'Column ID must be a valid UUID' })
  columnId?: string | null;

  @IsOptional()
  @IsUUID(undefined, { message: 'Assigned user ID must be a valid UUID' })
  assignedToId?: string | null;

  @IsOptional()
  @IsDateString({}, { message: 'Due date must be a valid date string' })
  dueDate?: string;

  @IsOptional()
  @IsBoolean({ message: 'Resolve must be a boolean value' })
  resolve?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Close must be a boolean value' })
  close?: boolean;
}