import { PartialType } from '@nestjs/mapped-types';
import { CreateTaskDto } from './create-task.dto';

/**
 * Data Transfer Object for updating a task
 * All fields are optional for partial updates
 * Inherits validation rules from CreateTaskDto
 */
export class UpdateTaskDto extends PartialType(CreateTaskDto) { }
