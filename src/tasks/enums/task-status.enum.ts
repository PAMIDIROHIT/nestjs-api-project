/**
 * Task status enumeration
 * Represents the possible states of a task
 */
export enum TaskStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in-progress',
    COMPLETED = 'completed',
}

/**
 * Array of valid task status values
 * Useful for validation and documentation
 */
export const TASK_STATUS_VALUES = Object.values(TaskStatus);
