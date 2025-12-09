import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { BatchCreateTaskDto } from './dto/batch-create-task.dto';
import { QueryListDto } from './dto/query-list.dto';
import { TaskStatus } from './enum/task.enums';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
    private readonly dataSource: DataSource,
  ) {}

  async create(payload: CreateTaskDto) {
    // server-side check: if status != problem and problem_desc present => reject
    if (payload.status !== TaskStatus.PROBLEM && payload.problem_desc) {
      throw new BadRequestException('problem_desc harus kosong jika status bukan problem');
    }
    if (payload.status === TaskStatus.PROBLEM && !payload.problem_desc) {
      throw new BadRequestException('problem_desc wajib jika status = problem');
    }

    const task = this.taskRepo.create({
      ...payload,
      due_date: new Date(payload.due_date),
    });
    const saved = await this.taskRepo.save(task);
    return { status: 'Success', message: 'Task created', data: saved };
  }

  // Batch create — atomic (transaction)
  async createBatch(payload: BatchCreateTaskDto) {
    const tasksToSave = payload.tasks.map((t) => ({
      ...t,
      due_date: new Date(t.due_date),
    }));

    return await this.dataSource.transaction(async (manager) => {
      const inserted: Task[] = [];
      for (const t of tasksToSave) {
        // server-side business checks same as single
        if (t.status !== TaskStatus.PROBLEM && t.problem_desc) {
          throw new BadRequestException('problem_desc harus kosong jika status bukan problem');
        }
        if (t.status === TaskStatus.PROBLEM && !t.problem_desc) {
          throw new BadRequestException('problem_desc wajib jika status = problem');
        }
        const ent = manager.create(Task, t);
        const saved = await manager.save(ent);
        inserted.push(saved);
      }
      return { status: 'Success', message: 'Batch created', count: inserted.length, data: inserted };
    });
  }

  // List with filters + search + pagination
  async findAll(query: QueryListDto) {
    const page = Number(query.page || 1);
    const limit = Math.min(Number(query.limit || 100), 1000);
    const skip = (page - 1) * limit;

    const qb = this.taskRepo.createQueryBuilder('task');

    if (query.search) {
      qb.andWhere('(task.title LIKE :q OR task.description LIKE :q)', { q: `%${query.search}%` });
    }
    if (query.status) {
      qb.andWhere('task.status = :status', { status: query.status });
    }
    if (query.priority) {
      qb.andWhere('task.priority = :priority', { priority: query.priority });
    }

    qb.orderBy('task.created_at', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    const totalPages = Math.ceil(total / limit);

    return {
      status: 'Success',
      data,
      meta: { total, totalPages, page, limit },
    };
  }

  async findOne(id: string) {
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    return { status: 'Success', data: task };
  }

  async update(id: string, payload: UpdateTaskDto) {
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    // If update includes status or problem_desc, enforce business rule
    const newStatus = payload.status ?? task.status;
    const newProblemDesc = payload.problem_desc ?? task.problem_desc;

    if (newStatus !== TaskStatus.PROBLEM && newProblemDesc) {
      throw new BadRequestException('problem_desc harus kosong jika status bukan problem');
    }
    if (newStatus === TaskStatus.PROBLEM && !newProblemDesc) {
      throw new BadRequestException('problem_desc wajib jika status = problem');
    }

    Object.assign(task, {
      ...payload,
      ...(payload.due_date ? { due_date: new Date(payload.due_date) } : {}),
    });

    const updated = await this.taskRepo.save(task);
    return { status: 'Success', message: 'Task updated', data: updated };
  }
async deleteOne(id: string) {
  const result = await this.taskRepo.delete(id);

  if (result.affected === 0) {
    throw new NotFoundException(`Task dengan id ${id} tidak ditemukan`);
  }

  return {
    status: 'Success',
    message: `Task dengan id ${id} dihapus`,
  };
}
  // Delete — sesuai spesifikasi: menerima body { ids: string[] } untuk delete many
  async deleteMany(ids: string[]) {
    if (!ids || ids.length === 0) {
      throw new BadRequestException('ids wajib diisi');
    }
    await this.taskRepo.delete(ids);
    return { status: 'Success', message: `Deleted ${ids.length} tasks` };
  }
}
