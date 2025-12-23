import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';
import { User } from '../../users/entities/user.entity';

describe('AuthController', () => {
    let controller: AuthController;
    let authService: AuthService;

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

    const mockUserWithoutPassword = {
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        tasks: mockUser.tasks,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
    };

    const mockAuthService = {
        register: jest.fn(),
        login: jest.fn(),
        getProfile: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: AuthService,
                    useValue: mockAuthService,
                },
            ],
        }).compile();

        controller = module.get<AuthController>(AuthController);
        authService = module.get<AuthService>(AuthService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('register', () => {
        const registerDto = {
            email: 'test@example.com',
            password: 'Password123',
            name: 'Test User',
        };

        it('should register a new user', async () => {
            mockAuthService.register.mockResolvedValue(mockUserWithoutPassword);

            const result = await controller.register(registerDto);

            expect(result).toEqual(mockUserWithoutPassword);
            expect(mockAuthService.register).toHaveBeenCalledWith(registerDto);
        });

        it('should throw error if registration fails', async () => {
            mockAuthService.register.mockRejectedValue(
                new Error('Registration failed'),
            );

            await expect(controller.register(registerDto)).rejects.toThrow(
                'Registration failed',
            );
        });
    });

    describe('login', () => {
        const loginDto = {
            email: 'test@example.com',
            password: 'Password123',
        };

        const loginResponse = {
            access_token: 'jwt-token',
            user: {
                id: mockUser.id,
                email: mockUser.email,
                name: mockUser.name,
            },
        };

        it('should login user and return token', async () => {
            mockAuthService.login.mockResolvedValue(loginResponse);

            const result = await controller.login(loginDto);

            expect(result).toEqual(loginResponse);
            expect(result.access_token).toBe('jwt-token');
            expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
        });

        it('should throw error if login fails', async () => {
            mockAuthService.login.mockRejectedValue(new Error('Invalid credentials'));

            await expect(controller.login(loginDto)).rejects.toThrow(
                'Invalid credentials',
            );
        });
    });

    describe('getProfile', () => {
        it('should return user profile', () => {
            mockAuthService.getProfile.mockReturnValue(mockUserWithoutPassword);

            const result = controller.getProfile(mockUser);

            expect(result).toEqual(mockUserWithoutPassword);
            expect(mockAuthService.getProfile).toHaveBeenCalledWith(mockUser);
        });
    });
});
