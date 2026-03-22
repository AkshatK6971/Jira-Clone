import { IsString, MinLength } from 'class-validator';

export class CreateCommentDto {
  @IsString({ message: 'Comment content must be a string' })
  @MinLength(1, { message: 'Comment content cannot be empty' })
  content: string;
}

export class UpdateCommentDto {
  @IsString({ message: 'Comment content must be a string' })
  @MinLength(1, { message: 'Comment content cannot be empty' })
  content: string;
}