import { Injectable, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

/**
 * Interface for creating a new user
 */
export interface CreateUserDto {
    email: string;
    password: string;
    name: string;
}

/**
 * Users service
 * Handles user-related database operations
 */
@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);
    private readonly BCRYPT_ROUNDS = 10;

    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    /**
     * Create a new user in the database
     * @param createUserDto - User creation data
     * @returns Created user (without password)
     * @throws ConflictException if email already exists
     */
    async create(createUserDto: CreateUserDto): Promise<User> {
        const { email, password, name } = createUserDto;

        // Check if email already exists
        const existingUser = await this.findByEmail(email);
        if (existingUser) {
            this.logger.warn(`Registration attempt with existing email: ${email}`);
            throw new ConflictException('Email already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, this.BCRYPT_ROUNDS);

        // Create user entity
        const user = this.usersRepository.create({
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            name: name.trim(),
        });

        // Save and return user
        const savedUser = await this.usersRepository.save(user);
        this.logger.log(`New user created: ${savedUser.id}`);

        return savedUser;
    }

    /**
     * Find a user by email address
     * @param email - Email to search for
     * @returns User if found, null otherwise
     */
    async findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { email: email.toLowerCase().trim() },
        });
    }

    /**
     * Find a user by ID
     * @param id - User ID (UUID)
     * @returns User if found, null otherwise
     */
    async findById(id: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { id },
        });
    }

    /**
     * Find a user by ID with password included (for authentication)
     * @param id - User ID (UUID)
     * @returns User with password if found, null otherwise
     */
    async findByIdWithPassword(id: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { id },
            select: ['id', 'email', 'password', 'name', 'createdAt', 'updatedAt'],
        });
    }

    /**
     * Find a user by email with password included (for authentication)
     * @param email - Email to search for
     * @returns User with password if found, null otherwise
     */
    async findByEmailWithPassword(email: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { email: email.toLowerCase().trim() },
            select: ['id', 'email', 'password', 'name', 'createdAt', 'updatedAt'],
        });
    }
}
