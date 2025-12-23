import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { TaskStatus } from '../enums/task-status.enum';

/**
 * Data Transfer Object for creating a new task
 * Validates task title, description, status, and due date
 */
export class CreateTaskDto {
    /**
     * Task title (required)
     * Must be between 1 and 255 characters
     */
    @IsString()
    @MinLength(1, { message: 'Title is required' })
    @MaxLength(255, { message: 'Title must not exceed 255 characters' })
    title: string;

    /**
     * Task description (optional)
     * Maximum 2000 characters
     */
    @IsOptional()
    @IsString()
    @MaxLength(2000, { message: 'Description must not exceed 2000 characters' })
    description?: string;

    /**
     * Task status (optional)
     * Defaults to 'pending' if not provided
     */
    @IsOptional()
    @IsEnum(TaskStatus, {
        message: 'Status must be one of: pending, in-progress, completed',
    })
    status?: TaskStatus;

    /**
     * Task due date (optional)
     * Must be a valid ISO 8601 date string
     */
    @IsOptional()
    @IsDateString({}, { message: 'Due date must be a valid ISO 8601 date string' })
    dueDate?: string;
}
