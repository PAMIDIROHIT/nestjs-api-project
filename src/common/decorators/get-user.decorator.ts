import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../users/entities/user.entity';

/**
 * Custom decorator to extract user from request
 * Uses JWT strategy to attach user to request object
 * 
 * @example
 * @Get('profile')
 * getProfile(@GetUser() user: User) {
 *   return user;
 * }
 * 
 * @example
 * // Get specific property
 * @Get('profile')
 * getProfile(@GetUser('email') email: string) {
 *   return email;
 * }
 */
export const GetUser = createParamDecorator(
    (data: keyof User | undefined, ctx: ExecutionContext): User | unknown => {
        const request = ctx.switchToHttp().getRequest();
        const user = request.user as User;

        // If specific property is requested, return only that property
        if (data) {
            return user[data];
        }

        // Return full user object (without password)
        return user;
    },
);
