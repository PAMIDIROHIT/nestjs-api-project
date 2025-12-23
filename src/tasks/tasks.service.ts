import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto, PaginatedResponse } from './dto/query-task.dto';
import { User } from '../users/entities/user.entity';

/**
 * Tasks service
 * Handles task-related database operations with user authorization
 */
@Injectable()
export class TasksService {
    private readonly logger = new Logger(TasksService.name);

    constructor(
        @InjectRepository(Task)
        private readonly tasksRepository: Repository<Task>,
    ) { }

    /**
     * Create a new task for a user
     * @param createTaskDto - Task creation data
     * @param user - Authenticated user
     * @returns Created task
     */
    async create(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
        const task = this.tasksRepository.create({
            ...createTaskDto,
            dueDate: createTaskDto.dueDate
                ? new Date(createTaskDto.dueDate)
                : null,
            userId: user.id,
        });

        const savedTask = await this.tasksRepository.save(task);
        this.logger.log(`Task created: ${savedTask.id} by user ${user.id}`);

        return savedTask;
    }

    /**
     * Find all tasks for a user with pagination
     * @param queryTaskDto - Pagination parameters
     * @param user - Authenticated user
     * @returns Paginated list of tasks
     */
    async findAll(
        queryTaskDto: QueryTaskDto,
        user: User,
    ): Promise<PaginatedResponse<Task>> {
        const { page = 1, limit = 10 } = queryTaskDto;
        const skip = (page - 1) * limit;

        const [tasks, total] = await this.tasksRepository.findAndCount({
            where: { userId: user.id },
            order: { createdAt: 'DESC' },
            skip,
            take: limit,
        });

        const totalPages = Math.ceil(total / limit);

        return {
            data: tasks,
            meta: {
                total,
                page,
                limit,
                totalPages,
            },
        };
    }

    /**
     * Find a single task by ID
     * Validates that the task belongs to the authenticated user
     * @param id - Task ID (UUID)
     * @param user - Authenticated user
     * @returns Task if found and owned by user
     * @throws NotFoundException if task not found
     * @throws ForbiddenException if task belongs to another user
     */
    async findOne(id: string, user: User): Promise<Task> {
        const task = await this.tasksRepository.findOne({
            where: { id },
        });

        if (!task) {
            throw new NotFoundException(`Task with ID ${id} not found`);
        }

        // Check ownership
        if (task.userId !== user.id) {
            this.logger.warn(
                `User ${user.id} attempted to access task ${id} owned by ${task.userId}`,
            );
            throw new ForbiddenException('You do not have access to this task');
        }

        return task;
    }

    /**
     * Update a task by ID
     * Validates ownership before updating
     * @param id - Task ID (UUID)
     * @param updateTaskDto - Partial update data
     * @param user - Authenticated user
     * @returns Updated task
     */
    async update(
        id: string,
        updateTaskDto: UpdateTaskDto,
        user: User,
    ): Promise<Task> {
        // Verify ownership first
        const task = await this.findOne(id, user);

        // Prepare update data - explicitly build the object to avoid type issues
        if (updateTaskDto.title !== undefined) {
            task.title = updateTaskDto.title;
        }
        if (updateTaskDto.description !== undefined) {
            task.description = updateTaskDto.description;
        }
        if (updateTaskDto.status !== undefined) {
            task.status = updateTaskDto.status;
        }
        if (updateTaskDto.dueDate !== undefined) {
            task.dueDate = updateTaskDto.dueDate
                ? new Date(updateTaskDto.dueDate)
                : null;
        }
        const updatedTask = await this.tasksRepository.save(task);

        this.logger.log(`Task updated: ${id} by user ${user.id}`);

        return updatedTask;
    }

    /**
     * Delete a task by ID
     * Validates ownership before deleting
     * @param id - Task ID (UUID)
     * @param user - Authenticated user
     */
    async remove(id: string, user: User): Promise<void> {
        // Verify ownership first
        await this.findOne(id, user);

        await this.tasksRepository.delete(id);

        this.logger.log(`Task deleted: ${id} by user ${user.id}`);
    }
}
