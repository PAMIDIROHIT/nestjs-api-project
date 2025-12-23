import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { TasksService } from '../tasks.service';
import { Task } from '../entities/task.entity';
import { TaskStatus } from '../enums/task-status.enum';
import { User } from '../../users/entities/user.entity';

describe('TasksService', () => {
    let service: TasksService;
    let repository: Repository<Task>;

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

    const mockUser2: User = {
        id: '223e4567-e89b-12d3-a456-426614174000',
        email: 'other@example.com',
        password: 'hashedPassword456',
        name: 'Other User',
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

    const mockRepository = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        findAndCount: jest.fn(),
        delete: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TasksService,
                {
                    provide: getRepositoryToken(Task),
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<TasksService>(TasksService);
        repository = module.get<Repository<Task>>(getRepositoryToken(Task));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        const createTaskDto = {
            title: 'New Task',
            description: 'Task Description',
            status: TaskStatus.PENDING,
        };

        it('should create a task successfully', async () => {
            mockRepository.create.mockReturnValue(mockTask);
            mockRepository.save.mockResolvedValue(mockTask);

            const result = await service.create(createTaskDto, mockUser);

            expect(result).toEqual(mockTask);
            expect(mockRepository.create).toHaveBeenCalledWith({
                ...createTaskDto,
                dueDate: null,
                userId: mockUser.id,
            });
            expect(mockRepository.save).toHaveBeenCalled();
        });

        it('should create a task with due date', async () => {
            const dtoWithDueDate = {
                ...createTaskDto,
                dueDate: '2024-12-31T23:59:59.000Z',
            };
            mockRepository.create.mockReturnValue(mockTask);
            mockRepository.save.mockResolvedValue(mockTask);

            await service.create(dtoWithDueDate, mockUser);

            expect(mockRepository.create).toHaveBeenCalledWith({
                ...createTaskDto,
                dueDate: new Date('2024-12-31T23:59:59.000Z'),
                userId: mockUser.id,
            });
        });
    });

    describe('findAll', () => {
        it('should return paginated tasks', async () => {
            const mockTasks = [mockTask];
            mockRepository.findAndCount.mockResolvedValue([mockTasks, 1]);

            const result = await service.findAll({ page: 1, limit: 10 }, mockUser);

            expect(result).toEqual({
                data: mockTasks,
                meta: {
                    total: 1,
                    page: 1,
                    limit: 10,
                    totalPages: 1,
                },
            });
            expect(mockRepository.findAndCount).toHaveBeenCalledWith({
                where: { userId: mockUser.id },
                order: { createdAt: 'DESC' },
                skip: 0,
                take: 10,
            });
        });

        it('should calculate correct skip value for pagination', async () => {
            mockRepository.findAndCount.mockResolvedValue([[], 0]);

            await service.findAll({ page: 3, limit: 20 }, mockUser);

            expect(mockRepository.findAndCount).toHaveBeenCalledWith({
                where: { userId: mockUser.id },
                order: { createdAt: 'DESC' },
                skip: 40, // (3-1) * 20
                take: 20,
            });
        });

        it('should calculate totalPages correctly', async () => {
            mockRepository.findAndCount.mockResolvedValue([[], 25]);

            const result = await service.findAll({ page: 1, limit: 10 }, mockUser);

            expect(result.meta.totalPages).toBe(3); // Math.ceil(25/10)
        });

        it('should use default pagination values', async () => {
            mockRepository.findAndCount.mockResolvedValue([[], 0]);

            await service.findAll({}, mockUser);

            expect(mockRepository.findAndCount).toHaveBeenCalledWith({
                where: { userId: mockUser.id },
                order: { createdAt: 'DESC' },
                skip: 0,
                take: 10,
            });
        });
    });

    describe('findOne', () => {
        it('should return a task when found and owned by user', async () => {
            mockRepository.findOne.mockResolvedValue(mockTask);

            const result = await service.findOne(mockTask.id, mockUser);

            expect(result).toEqual(mockTask);
            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockTask.id },
            });
        });

        it('should throw NotFoundException when task not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            await expect(service.findOne('nonexistent-id', mockUser)).rejects.toThrow(
                NotFoundException,
            );
        });

        it('should throw ForbiddenException when task belongs to another user', async () => {
            const otherUserTask = { ...mockTask, userId: mockUser2.id };
            mockRepository.findOne.mockResolvedValue(otherUserTask);

            await expect(
                service.findOne(otherUserTask.id, mockUser),
            ).rejects.toThrow(ForbiddenException);
        });
    });

    describe('update', () => {
        const updateTaskDto = {
            title: 'Updated Title',
            status: TaskStatus.COMPLETED,
        };

        it('should update a task successfully', async () => {
            const updatedTask = { ...mockTask, ...updateTaskDto };
            mockRepository.findOne.mockResolvedValue(mockTask);
            mockRepository.save.mockResolvedValue(updatedTask);

            const result = await service.update(mockTask.id, updateTaskDto, mockUser);

            expect(result.title).toBe(updateTaskDto.title);
            expect(result.status).toBe(updateTaskDto.status);
        });

        it('should update due date correctly', async () => {
            const updateWithDueDate = { dueDate: '2024-12-31T23:59:59.000Z' };
            mockRepository.findOne.mockResolvedValue(mockTask);
            mockRepository.save.mockResolvedValue({
                ...mockTask,
                dueDate: new Date('2024-12-31T23:59:59.000Z'),
            });

            await service.update(mockTask.id, updateWithDueDate, mockUser);

            expect(mockRepository.save).toHaveBeenCalled();
        });

        it('should throw NotFoundException when updating non-existent task', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            await expect(
                service.update('nonexistent-id', updateTaskDto, mockUser),
            ).rejects.toThrow(NotFoundException);
        });

        it('should throw ForbiddenException when updating another user task', async () => {
            const otherUserTask = { ...mockTask, userId: mockUser2.id };
            mockRepository.findOne.mockResolvedValue(otherUserTask);

            await expect(
                service.update(otherUserTask.id, updateTaskDto, mockUser),
            ).rejects.toThrow(ForbiddenException);
        });
    });

    describe('remove', () => {
        it('should delete a task successfully', async () => {
            mockRepository.findOne.mockResolvedValue(mockTask);
            mockRepository.delete.mockResolvedValue({ affected: 1 });

            await service.remove(mockTask.id, mockUser);

            expect(mockRepository.delete).toHaveBeenCalledWith(mockTask.id);
        });

        it('should throw NotFoundException when deleting non-existent task', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            await expect(service.remove('nonexistent-id', mockUser)).rejects.toThrow(
                NotFoundException,
            );
            expect(mockRepository.delete).not.toHaveBeenCalled();
        });

        it('should throw ForbiddenException when deleting another user task', async () => {
            const otherUserTask = { ...mockTask, userId: mockUser2.id };
            mockRepository.findOne.mockResolvedValue(otherUserTask);

            await expect(
                service.remove(otherUserTask.id, mockUser),
            ).rejects.toThrow(ForbiddenException);
            expect(mockRepository.delete).not.toHaveBeenCalled();
        });
    });
});
