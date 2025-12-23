import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
    Index,
} from 'typeorm';
import { Task } from '../../tasks/entities/task.entity';
import { Exclude } from 'class-transformer';

/**
 * User entity representing the users table in the database
 * Contains authentication data and relationships to tasks
 */
@Entity('users')
export class User {
    /**
     * Unique identifier for the user (UUID)
     */
    @PrimaryGeneratedColumn('uuid')
    id: string;

    /**
     * User's email address (unique, indexed for fast lookups)
     */
    @Column({ unique: true })
    @Index()
    email: string;

    /**
     * Hashed password (excluded from JSON serialization)
     */
    @Column()
    @Exclude()
    password: string;

    /**
     * User's display name
     */
    @Column()
    name: string;

    /**
     * Tasks owned by this user
     * Cascade delete when user is deleted
     */
    @OneToMany(() => Task, (task) => task.user, {
        cascade: true,
        eager: false,
    })
    tasks: Task[];

    /**
     * Timestamp when the user was created
     */
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    /**
     * Timestamp when the user was last updated
     */
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    /**
     * Converts user to plain object (excludes password)
     * @returns User object without sensitive data
     */
    toJSON(): Omit<User, 'password'> {
        const { password, ...userWithoutPassword } = this;
        return userWithoutPassword as Omit<User, 'password'>;
    }
}
