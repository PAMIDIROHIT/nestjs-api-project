import {
    Controller,
    Post,
    Get,
    Body,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AuthService, LoginResponse } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';

/**
 * Authentication controller
 * Handles user registration, login, and profile endpoints
 */
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    /**
     * Register a new user
     * POST /auth/register
     * @param registerDto - Registration data
     * @returns Created user without password
     */
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(
        @Body() registerDto: RegisterDto,
    ): Promise<Omit<User, 'password'>> {
        return this.authService.register(registerDto);
    }

    /**
     * Login a user
     * POST /auth/login
     * @param loginDto - Login credentials
     * @returns Access token and user info
     */
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
        return this.authService.login(loginDto);
    }

    /**
     * Get current user's profile
     * GET /auth/profile
     * Requires valid JWT token
     * @param user - Authenticated user from JWT
     * @returns User profile without password
     */
    @Get('profile')
    @UseGuards(JwtAuthGuard)
    getProfile(@GetUser() user: User): Omit<User, 'password'> {
        return this.authService.getProfile(user);
    }
}
