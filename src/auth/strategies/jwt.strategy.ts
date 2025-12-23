import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';

/**
 * JWT payload structure
 */
export interface JwtPayload {
    sub: string; // User ID
    email: string;
    iat?: number; // Issued at
    exp?: number; // Expiration
}

/**
 * JWT Strategy for Passport authentication
 * Validates JWT tokens and loads user from database
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private readonly usersService: UsersService,
        configService: ConfigService,
    ) {
        super({
            // Extract JWT from Authorization Bearer header
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            // Reject expired tokens
            ignoreExpiration: false,
            // Use secret from environment or fallback
            secretOrKey: configService.get<string>('JWT_SECRET') || 'your-super-secret-jwt-key-min-32-characters-long',
        });
    }

    /**
     * Validate JWT payload and load user from database
     * Called after JWT signature is verified
     * @param payload - Decoded JWT payload
     * @returns User object (attached to request)
     * @throws UnauthorizedException if user not found
     */
    async validate(payload: JwtPayload): Promise<User> {
        const { sub: userId } = payload;

        // Load user from database
        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException('User not found or token invalid');
        }

        // Return user (will be attached to request.user)
        return user;
    }
}
