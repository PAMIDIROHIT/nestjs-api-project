import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * Data Transfer Object for user login
 * Validates email format and password presence
 */
export class LoginDto {
    /**
     * User's email address
     * Must be a valid email format
     */
    @IsEmail({}, { message: 'Please provide a valid email address' })
    email: string;

    /**
     * User's password
     * Must be at least 1 character (actual validation happens in auth service)
     */
    @IsString()
    @MinLength(1, { message: 'Password is required' })
    password: string;
}
