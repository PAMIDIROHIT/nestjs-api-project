import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Standard API response structure
 */
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    timestamp: string;
}

/**
 * Transform interceptor
 * Wraps all successful responses in a consistent structure
 */
@Injectable()
export class TransformInterceptor<T>
    implements NestInterceptor<T, ApiResponse<T>> {
    /**
     * Intercept and transform the response
     * @param context - Execution context
     * @param next - Call handler
     * @returns Observable with transformed response
     */
    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<ApiResponse<T>> {
        return next.handle().pipe(
            map((data) => ({
                success: true,
                data,
                timestamp: new Date().toISOString(),
            })),
        );
    }
}
