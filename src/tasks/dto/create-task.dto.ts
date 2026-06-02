import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
  IsDateString,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description: string = '';

  @IsNumber()
  @Min(0)
  @Max(3)
  priority: number;

  @IsDateString()
  dueDate: string;

  @IsString()
  @IsOptional()
  link: string = '';

  @IsBoolean()
  @IsOptional()
  isCompleted: boolean = false;
}
