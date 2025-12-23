import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
jest.mock('bcrypt');

describe('AuthService', () => {
    let service: AuthService;
    let usersService: UsersService;
    let jwtService: JwtService;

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

    const mockUsersService = {
        create: jest.fn(),
        findByEmail: jest.fn(),
        findById: jest.fn(),
        findByEmailWithPassword: jest.fn(),
    };

    const mockJwtService = {
        sign: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: UsersService,
                    useValue: mockUsersService,
                },
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        usersService = module.get<UsersService>(UsersService);
        jwtService = module.get<JwtService>(JwtService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('register', () => {
        const registerDto = {
            email: 'test@example.com',
            password: 'Password123',
            name: 'Test User',
        };

        it('should register a new user successfully', async () => {
            mockUsersService.create.mockResolvedValue(mockUser);

            const result = await service.register(registerDto);

            expect(result).toBeDefined();
            expect(result.email).toBe(mockUser.email);
            expect(result.name).toBe(mockUser.name);
            expect(result.id).toBe(mockUser.id);
            expect((result as Record<string, unknown>).password).toBeUndefined();
            expect(mockUsersService.create).toHaveBeenCalledWith({
                email: registerDto.email,
                password: registerDto.password,
                name: registerDto.name,
            });
        });

        it('should throw error when user creation fails', async () => {
            mockUsersService.create.mockRejectedValue(new Error('Creation failed'));

            await expect(service.register(registerDto)).rejects.toThrow(
                'Creation failed',
            );
        });
    });

    describe('login', () => {
        const loginDto = {
            email: 'test@example.com',
            password: 'Password123',
        };

        it('should login user with valid credentials', async () => {
            mockUsersService.findByEmailWithPassword.mockResolvedValue(mockUser);
            (bcrypt.compare as jest.Mock).mockResolvedValue(true);
            mockJwtService.sign.mockReturnValue('jwt-token');

            const result = await service.login(loginDto);

            expect(result).toEqual({
                access_token: 'jwt-token',
                user: {
                    id: mockUser.id,
                    email: mockUser.email,
                    name: mockUser.name,
                },
            });
            expect(mockUsersService.findByEmailWithPassword).toHaveBeenCalledWith(
                loginDto.email,
            );
            expect(bcrypt.compare).toHaveBeenCalledWith(
                loginDto.password,
                mockUser.password,
            );
            expect(mockJwtService.sign).toHaveBeenCalledWith({
                email: mockUser.email,
                sub: mockUser.id,
            });
        });

        it('should throw UnauthorizedException for unknown email', async () => {
            mockUsersService.findByEmailWithPassword.mockResolvedValue(null);

            await expect(service.login(loginDto)).rejects.toThrow(
                UnauthorizedException,
            );
            await expect(service.login(loginDto)).rejects.toThrow('Invalid credentials');
            expect(bcrypt.compare).not.toHaveBeenCalled();
        });

        it('should throw UnauthorizedException for invalid password', async () => {
            mockUsersService.findByEmailWithPassword.mockResolvedValue(mockUser);
            (bcrypt.compare as jest.Mock).mockResolvedValue(false);

            await expect(service.login(loginDto)).rejects.toThrow(
                UnauthorizedException,
            );
            await expect(service.login(loginDto)).rejects.toThrow('Invalid credentials');
        });
    });

    describe('validateUser', () => {
        it('should return user when found', async () => {
            mockUsersService.findById.mockResolvedValue(mockUser);

            const result = await service.validateUser(mockUser.id);

            expect(result).toEqual(mockUser);
            expect(mockUsersService.findById).toHaveBeenCalledWith(mockUser.id);
        });

        it('should return null when user not found', async () => {
            mockUsersService.findById.mockResolvedValue(null);

            const result = await service.validateUser('nonexistent-id');

            expect(result).toBeNull();
        });
    });

    describe('getProfile', () => {
        it('should return user without password', () => {
            const result = service.getProfile(mockUser);

            expect(result.id).toBe(mockUser.id);
            expect(result.email).toBe(mockUser.email);
            expect(result.name).toBe(mockUser.name);
            expect((result as Record<string, unknown>).password).toBeUndefined();
        });
    });
});
