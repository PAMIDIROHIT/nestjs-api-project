import {
    IsEmail,
    IsString,
    MinLength,
    MaxLength,
    Matches,
} from 'class-validator';

/**
 * Data Transfer Object for user registration
 * Validates email format, password strength, and name length
 */
export class RegisterDto {
    /**
     * User's email address
     * Must be a valid email format
     */
    @IsEmail({}, { message: 'Please provide a valid email address' })
    email: string;

    /**
     * User's password
     * Requirements:
     * - Minimum 8 characters
     * - At least 1 uppercase letter
     * - At least 1 lowercase letter
     * - At least 1 number
     */
    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @MaxLength(50, { message: 'Password must not exceed 50 characters' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&_-]+$/,
        {
            message:
                'Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number',
        },
    )
    password: string;

    /**
     * User's display name
     * Must be between 2 and 100 characters
     */
    @IsString()
    @MinLength(2, { message: 'Name must be at least 2 characters long' })
    @MaxLength(100, { message: 'Name must not exceed 100 characters' })
    name: string;
}
