import {
  IsEnum,
  IsNotEmpty,
  Length,
  IsDateString,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { TaskPriority, TaskStatus } from '../enum/task.enums';
import { IsFutureDate } from '../validator/is-future-date.validator';

export class CreateTaskDto {
  @IsNotEmpty()
  @Length(1, 100)
  title: string;

  @IsNotEmpty()
  assign: string;

  @IsNotEmpty()
  description: string;

  @IsEnum(TaskStatus)
  status: TaskStatus;

  @IsEnum(TaskPriority)
  priority: TaskPriority;

  @IsDateString()
  @IsFutureDate()
  due_date: string;

 
  @ValidateIf((o) => o.status === TaskStatus.PROBLEM)
  @IsNotEmpty()
  problem_desc?: string;
}
