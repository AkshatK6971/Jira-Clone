import { IsNotEmpty, IsString } from 'class-validator';

export class CreateBoardDto {
  @IsString({ message: 'Board name must be a string' })
  @IsNotEmpty({ message: 'Board name is required' })
  name: string;
}

export class UpdateBoardDto {
  @IsString({ message: 'Board name must be a string' })
  @IsNotEmpty({ message: 'Board name is required' })
  name: string;
}