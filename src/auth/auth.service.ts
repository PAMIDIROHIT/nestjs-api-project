import {
    Injectable,
    UnauthorizedException,
    Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService, CreateUserDto } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

/**
 * Login response structure
 */
export interface LoginResponse {
    access_token: string;
    user: {
        id: string;
        email: string;
        name: string;
    };
}

/**
 * Authentication service
 * Handles user registration, login, and token generation
 */
@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) { }

    /**
     * Register a new user
     * @param registerDto - Registration data
     * @returns Created user (without password)
     */
    async register(registerDto: RegisterDto): Promise<Omit<User, 'password'>> {
        const createUserDto: CreateUserDto = {
            email: registerDto.email,
            password: registerDto.password,
            name: registerDto.name,
        };

        const user = await this.usersService.create(createUserDto);
        this.logger.log(`User registered: ${user.email}`);

        // Return user without password
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword as Omit<User, 'password'>;
    }

    /**
     * Login a user and generate JWT token
     * @param loginDto - Login credentials
     * @returns Access token and user info
     * @throws UnauthorizedException if credentials are invalid
     */
    async login(loginDto: LoginDto): Promise<LoginResponse> {
        const { email, password } = loginDto;

        // Find user with password field included
        const user = await this.usersService.findByEmailWithPassword(email);

        if (!user) {
            this.logger.warn(`Login attempt with unknown email: ${email}`);
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            this.logger.warn(`Failed login attempt for email: ${email}`);
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate JWT token
        const payload = {
            email: user.email,
            sub: user.id,
        };

        const accessToken = this.jwtService.sign(payload);

        this.logger.log(`User logged in: ${user.email}`);

        return {
            access_token: accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    }

    /**
     * Validate user by ID (used by JWT strategy)
     * @param userId - User ID from JWT payload
     * @returns User if found, null otherwise
     */
    async validateUser(userId: string): Promise<User | null> {
        return this.usersService.findById(userId);
    }

    /**
     * Get user profile from authenticated user
     * @param user - Authenticated user
     * @returns User profile without password
     */
    getProfile(user: User): Omit<User, 'password'> {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword as Omit<User, 'password'>;
    }
}
