import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Data Transfer Object for querying tasks with pagination
 * Supports page-based pagination with configurable page size
 */
export class QueryTaskDto {
    /**
     * Page number (1-indexed)
     * Default: 1
     */
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1, { message: 'Page must be at least 1' })
    page?: number = 1;

    /**
     * Number of items per page
     * Default: 10, Maximum: 100
     */
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1, { message: 'Limit must be at least 1' })
    @Max(100, { message: 'Limit must not exceed 100' })
    limit?: number = 10;
}

/**
 * Paginated response structure
 */
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
