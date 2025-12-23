import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from '../tasks.controller';
import { TasksService } from '../tasks.service';
import { Task } from '../entities/task.entity';
import { TaskStatus } from '../enums/task-status.enum';
import { User } from '../../users/entities/user.entity';

describe('TasksController', () => {
    let controller: TasksController;
    let tasksService: TasksService;

    const mockUser: User = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        password: 'hashedPassword123',
        name: 'Test User',
        tasks: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        toJSON: jest.fn(),
    };

    const mockTask: Task = {
        id: 'task-uuid-1',
        title: 'Test Task',
        description: 'Test Description',
        status: TaskStatus.PENDING,
        dueDate: null,
        userId: mockUser.id,
        user: mockUser,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockTasksService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            controllers: [TasksController],
            providers: [
                {
                    provide: TasksService,
                    useValue: mockTasksService,
                },
            ],
        }).compile();

        controller = module.get<TasksController>(TasksController);
        tasksService = module.get<TasksService>(TasksService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('create', () => {
        const createTaskDto = {
            title: 'New Task',
            description: 'Task Description',
        };

        it('should create a new task', async () => {
            mockTasksService.create.mockResolvedValue(mockTask);

            const result = await controller.create(createTaskDto, mockUser);

            expect(result).toEqual(mockTask);
            expect(mockTasksService.create).toHaveBeenCalledWith(
                createTaskDto,
                mockUser,
            );
        });
    });

    describe('findAll', () => {
        const paginatedResponse = {
            data: [mockTask],
            meta: {
                total: 1,
                page: 1,
                limit: 10,
                totalPages: 1,
            },
        };

        it('should return paginated tasks', async () => {
            mockTasksService.findAll.mockResolvedValue(paginatedResponse);

            const result = await controller.findAll(
                { page: 1, limit: 10 },
                mockUser,
            );

            expect(result).toEqual(paginatedResponse);
            expect(mockTasksService.findAll).toHaveBeenCalledWith(
                { page: 1, limit: 10 },
                mockUser,
            );
        });

        it('should handle empty query params', async () => {
            mockTasksService.findAll.mockResolvedValue(paginatedResponse);

            await controller.findAll({}, mockUser);

            expect(mockTasksService.findAll).toHaveBeenCalledWith({}, mockUser);
        });
    });

    describe('findOne', () => {
        it('should return a single task', async () => {
            mockTasksService.findOne.mockResolvedValue(mockTask);

            const result = await controller.findOne(mockTask.id, mockUser);

            expect(result).toEqual(mockTask);
            expect(mockTasksService.findOne).toHaveBeenCalledWith(
                mockTask.id,
                mockUser,
            );
        });
    });

    describe('update', () => {
        const updateTaskDto = {
            title: 'Updated Title',
            status: TaskStatus.COMPLETED,
        };

        it('should update a task', async () => {
            const updatedTask = { ...mockTask, ...updateTaskDto };
            mockTasksService.update.mockResolvedValue(updatedTask);

            const result = await controller.update(
                mockTask.id,
                updateTaskDto,
                mockUser,
            );

            expect(result).toEqual(updatedTask);
            expect(mockTasksService.update).toHaveBeenCalledWith(
                mockTask.id,
                updateTaskDto,
                mockUser,
            );
        });
    });

    describe('remove', () => {
        it('should delete a task', async () => {
            mockTasksService.remove.mockResolvedValue(undefined);

            const result = await controller.remove(mockTask.id, mockUser);

            expect(result).toBeUndefined();
            expect(mockTasksService.remove).toHaveBeenCalledWith(
                mockTask.id,
                mockUser,
            );
        });
    });
});
