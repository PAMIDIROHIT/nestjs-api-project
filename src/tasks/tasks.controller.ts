import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Query,
    HttpCode,
    HttpStatus,
    ParseUUIDPipe,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTaskDto, PaginatedResponse } from './dto/query-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { Task } from './entities/task.entity';

/**
 * Tasks controller
 * Handles CRUD operations for tasks
 * All endpoints require JWT authentication
 */
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    /**
     * Create a new task
     * POST /tasks
     * @param createTaskDto - Task creation data
     * @param user - Authenticated user
     * @returns Created task
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body() createTaskDto: CreateTaskDto,
        @GetUser() user: User,
    ): Promise<Task> {
        return this.tasksService.create(createTaskDto, user);
    }

    /**
     * Get all tasks for the authenticated user with pagination
     * GET /tasks?page=1&limit=10
     * @param queryTaskDto - Pagination parameters
     * @param user - Authenticated user
     * @returns Paginated list of tasks
     */
    @Get()
    findAll(
        @Query() queryTaskDto: QueryTaskDto,
        @GetUser() user: User,
    ): Promise<PaginatedResponse<Task>> {
        return this.tasksService.findAll(queryTaskDto, user);
    }

    /**
     * Get a single task by ID
     * GET /tasks/:id
     * @param id - Task ID (UUID)
     * @param user - Authenticated user
     * @returns Task if found and owned by user
     */
    @Get(':id')
    findOne(
        @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
        @GetUser() user: User,
    ): Promise<Task> {
        return this.tasksService.findOne(id, user);
    }

    /**
     * Update a task by ID
     * PATCH /tasks/:id
     * @param id - Task ID (UUID)
     * @param updateTaskDto - Partial update data
     * @param user - Authenticated user
     * @returns Updated task
     */
    @Patch(':id')
    update(
        @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
        @Body() updateTaskDto: UpdateTaskDto,
        @GetUser() user: User,
    ): Promise<Task> {
        return this.tasksService.update(id, updateTaskDto, user);
    }

    /**
     * Delete a task by ID
     * DELETE /tasks/:id
     * @param id - Task ID (UUID)
     * @param user - Authenticated user
     * @returns 204 No Content on success
     */
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(
        @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
        @GetUser() user: User,
    ): Promise<void> {
        return this.tasksService.remove(id, user);
    }
}
