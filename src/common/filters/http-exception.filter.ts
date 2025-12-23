import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Response structure for HTTP exceptions
 */
interface ErrorResponse {
    statusCode: number;
    message: string | string[];
    error: string;
    timestamp: string;
    path: string;
}

/**
 * Global HTTP exception filter
 * Catches all HTTP exceptions and formats them consistently
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);

    /**
     * Catch and handle HTTP exceptions
     * @param exception - The caught HTTP exception
     * @param host - Arguments host containing request/response
     */
    catch(exception: HttpException, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse();

        // Extract message from exception response
        let message: string | string[];
        let error: string;

        if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
            const responseObj = exceptionResponse as Record<string, unknown>;
            message = (responseObj.message as string | string[]) || exception.message;
            error = (responseObj.error as string) || this.getErrorName(status);
        } else {
            message = exception.message;
            error = this.getErrorName(status);
        }

        const errorResponse: ErrorResponse = {
            statusCode: status,
            message,
            error,
            timestamp: new Date().toISOString(),
            path: request.url,
        };

        // Log the error with stack trace in development
        if (process.env.NODE_ENV === 'development') {
            this.logger.error(
                `${request.method} ${request.url} - ${status} - ${JSON.stringify(message)}`,
                exception.stack,
            );
        } else {
            this.logger.error(
                `${request.method} ${request.url} - ${status} - ${JSON.stringify(message)}`,
            );
        }

        response.status(status).json(errorResponse);
    }

    /**
     * Get human-readable error name from status code
     * @param status - HTTP status code
     * @returns Error name string
     */
    private getErrorName(status: number): string {
        const errorNames: Record<number, string> = {
            [HttpStatus.BAD_REQUEST]: 'Bad Request',
            [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
            [HttpStatus.FORBIDDEN]: 'Forbidden',
            [HttpStatus.NOT_FOUND]: 'Not Found',
            [HttpStatus.CONFLICT]: 'Conflict',
            [HttpStatus.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
            [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
        };

        return errorNames[status] || 'Error';
    }
}
