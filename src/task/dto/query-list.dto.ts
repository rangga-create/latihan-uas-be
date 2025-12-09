import { IsOptional, IsNumberString, IsEnum, IsString } from 'class-validator';
import { TaskStatus, TaskPriority } from '../enum/task.enums';

export class QueryListDto {
  @IsOptional()
  @IsNumberString()
  page?: string;

  @IsOptional()
  @IsNumberString()
  limit?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;
}
