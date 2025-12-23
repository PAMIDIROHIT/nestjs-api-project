import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { TaskStatus } from '../enums/task-status.enum';

/**
 * Task entity representing the tasks table in the database
 * Contains task data and relationship to the owning user
 */
@Entity('tasks')
export class Task {
    /**
     * Unique identifier for the task (UUID)
     */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * Task title (max 255 characters)
     */
    @Column({ length: 255 })
    title: string;

    /**
     * Task description (optional, max 2000 characters)
     */
    @Column({ type: 'text', nullable: true })
    description: string | null;

    /**
     * Task status (pending, in-progress, completed)
     */
    @Column({
        type: 'enum',
        enum: TaskStatus,
        default: TaskStatus.PENDING,
    })
    status: TaskStatus;

    /**
     * Task due date (optional)
     */
    @Column({ type: 'timestamp', nullable: true, name: 'due_date' })
    dueDate: Date | null;

    /**
     * Foreign key to the owning user
     */
    @Column({ name: 'user_id' })
    @Index()
    userId: string;

    /**
     * User who owns this task
     * Cascade delete: when user is deleted, tasks are also deleted
     */
    @ManyToOne(() => User, (user) => user.tasks, {
        onDelete: 'CASCADE',
        eager: false,
    })
    @JoinColumn({ name: 'user_id' })
    user: User;

    /**
     * Timestamp when the task was created
     */
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    /**
     * Timestamp when the task was last updated
     */
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
