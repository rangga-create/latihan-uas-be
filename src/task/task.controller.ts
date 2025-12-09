import { Controller, Post, Body, Get, Query, Param, Patch, Delete } from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { BatchCreateTaskDto } from './dto/batch-create-task.dto';
import { QueryListDto } from './dto/query-list.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('api/tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  create(@Body() payload: CreateTaskDto) {
    return this.taskService.create(payload);
  }

  @Post('batch')
  createBatch(@Body() payload: BatchCreateTaskDto) {
    return this.taskService.createBatch(payload);
  }

  @Get()
  findAll(@Query() query: QueryListDto) {
    return this.taskService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.taskService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() payload: UpdateTaskDto) {
    return this.taskService.update(id, payload);
  }

@Delete(':id')
removeOne(@Param('id') id: string) {
  return this.taskService.deleteOne(id);
}

}
