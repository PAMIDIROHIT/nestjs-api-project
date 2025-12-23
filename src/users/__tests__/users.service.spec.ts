import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException } from '@nestjs/common';
import { UsersService } from '../users.service';
import { User } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');

describe('UsersService', () => {
    let service: UsersService;
    let repository: Repository<User>;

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

    const mockRepository = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getRepositoryToken(User),
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        repository = module.get<Repository<User>>(getRepositoryToken(User));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        const createUserDto = {
            email: 'test@example.com',
            password: 'Password123',
            name: 'Test User',
        };

        it('should create a new user successfully', async () => {
            mockRepository.findOne.mockResolvedValue(null); // No existing user
            (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
            mockRepository.create.mockReturnValue(mockUser);
            mockRepository.save.mockResolvedValue(mockUser);

            const result = await service.create(createUserDto);

            expect(result).toEqual(mockUser);
            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { email: createUserDto.email.toLowerCase().trim() },
            });
            expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 10);
            expect(mockRepository.create).toHaveBeenCalledWith({
                email: createUserDto.email.toLowerCase().trim(),
                password: 'hashedPassword123',
                name: createUserDto.name.trim(),
            });
            expect(mockRepository.save).toHaveBeenCalled();
        });

        it('should throw ConflictException if email already exists', async () => {
            mockRepository.findOne.mockResolvedValue(mockUser); // User exists

            await expect(service.create(createUserDto)).rejects.toThrow(
                ConflictException,
            );
            expect(mockRepository.findOne).toHaveBeenCalled();
            expect(mockRepository.save).not.toHaveBeenCalled();
        });

        it('should normalize email to lowercase', async () => {
            const upperCaseEmailDto = {
                ...createUserDto,
                email: 'TEST@EXAMPLE.COM',
            };

            mockRepository.findOne.mockResolvedValue(null);
            (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
            mockRepository.create.mockReturnValue(mockUser);
            mockRepository.save.mockResolvedValue(mockUser);

            await service.create(upperCaseEmailDto);

            expect(mockRepository.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    email: 'test@example.com',
                }),
            );
        });

        it('should trim whitespace from name', async () => {
            const whitespaceNameDto = {
                ...createUserDto,
                name: '  Test User  ',
            };

            mockRepository.findOne.mockResolvedValue(null);
            (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
            mockRepository.create.mockReturnValue(mockUser);
            mockRepository.save.mockResolvedValue(mockUser);

            await service.create(whitespaceNameDto);

            expect(mockRepository.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: 'Test User',
                }),
            );
        });
    });

    describe('findByEmail', () => {
        it('should find a user by email', async () => {
            mockRepository.findOne.mockResolvedValue(mockUser);

            const result = await service.findByEmail('test@example.com');

            expect(result).toEqual(mockUser);
            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
        });

        it('should return null if user not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.findByEmail('notfound@example.com');

            expect(result).toBeNull();
        });

        it('should normalize email to lowercase when searching', async () => {
            mockRepository.findOne.mockResolvedValue(mockUser);

            await service.findByEmail('TEST@EXAMPLE.COM');

            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
        });
    });

    describe('findById', () => {
        it('should find a user by id', async () => {
            mockRepository.findOne.mockResolvedValue(mockUser);

            const result = await service.findById(mockUser.id);

            expect(result).toEqual(mockUser);
            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockUser.id },
            });
        });

        it('should return null if user not found', async () => {
            mockRepository.findOne.mockResolvedValue(null);

            const result = await service.findById('nonexistent-id');

            expect(result).toBeNull();
        });
    });

    describe('findByIdWithPassword', () => {
        it('should find a user by id with password field', async () => {
            mockRepository.findOne.mockResolvedValue(mockUser);

            const result = await service.findByIdWithPassword(mockUser.id);

            expect(result).toEqual(mockUser);
            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { id: mockUser.id },
                select: ['id', 'email', 'password', 'name', 'createdAt', 'updatedAt'],
            });
        });
    });

    describe('findByEmailWithPassword', () => {
        it('should find a user by email with password field', async () => {
            mockRepository.findOne.mockResolvedValue(mockUser);

            const result = await service.findByEmailWithPassword('test@example.com');

            expect(result).toEqual(mockUser);
            expect(mockRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
                select: ['id', 'email', 'password', 'name', 'createdAt', 'updatedAt'],
            });
        });
    });
});
