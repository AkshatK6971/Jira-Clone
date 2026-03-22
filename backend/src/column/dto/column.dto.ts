import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateColumnDto {
  @IsString({ message: 'Column name must be a string' })
  @IsNotEmpty({ message: 'Column name is required' })
  name: string;

  @IsInt({ message: 'WIP limit must be an integer' })
  @IsNotEmpty({ message: 'WIP limit is required' })
  @Min(1, { message: 'WIP limit must be at least 1' })
  wipLimit: number;
}

export class UpdateColumnDto {
  @IsOptional()
  @IsString({ message: 'Column name must be a string' })
  name?: string;

  @IsOptional()
  @IsInt({ message: 'WIP limit must be an integer' })
  @Min(1, { message: 'WIP limit must be at least 1' })
  wipLimit?: number;

  @IsOptional()
  @IsInt({ message: 'Position must be an integer' })
  @Min(1, { message: 'Position must be at least 1' })
  position?: number;
}