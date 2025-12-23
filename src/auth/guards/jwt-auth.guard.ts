import {
    Injectable,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

/**
 * JWT Authentication Guard
 * Protects routes that require authentication
 * Uses Passport JWT strategy to validate tokens
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    /**
     * Determines if the request has a valid JWT
     * @param context - Execution context
     * @returns Boolean or Promise/Observable indicating authorization
     */
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        // Call parent AuthGuard to validate JWT
        return super.canActivate(context);
    }

    /**
     * Handle the result of authentication
     * Called after JWT strategy validation
     * @param err - Error from authentication
     * @param user - User from JWT strategy
     * @param info - Additional info (e.g., token expiration)
     * @returns User if authenticated
     * @throws UnauthorizedException if authentication fails
     */
    handleRequest<TUser = unknown>(
        err: Error | null,
        user: TUser,
        info: unknown,
    ): TUser {
        // Handle specific JWT errors
        if (info) {
            const infoObj = info as { name?: string; message?: string };
            if (infoObj.name === 'TokenExpiredError') {
                throw new UnauthorizedException('Token has expired');
            }
            if (infoObj.name === 'JsonWebTokenError') {
                throw new UnauthorizedException('Invalid token');
            }
        }

        // Handle general authentication errors
        if (err || !user) {
            throw new UnauthorizedException(
                err?.message || 'Authentication required',
            );
        }

        return user;
    }
}
