import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

/**
 * Bootstrap function to initialize and start the NestJS application
 * Configures security middleware, validation pipes, and global filters
 */
async function bootstrap(): Promise<void> {
    const logger = new Logger('Bootstrap');
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);

    // Security middleware - Helmet helps secure Express apps by setting various HTTP headers
    app.use(helmet());

    // CORS configuration - Allow requests from configured origin
    const corsOrigin = configService.get<string>('CORS_ORIGIN') || 'http://localhost:3000';
    app.enableCors({
        origin: corsOrigin,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    });

    // Global validation pipe - Validates DTOs and transforms payloads
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true, // Strip unknown properties
            forbidNonWhitelisted: true, // Throw error on unknown properties
            transform: true, // Auto-transform payloads to DTO instances
            transformOptions: {
                enableImplicitConversion: true, // Enable type conversion
            },
        }),
    );

    // Global exception filter - Standardized error responses
    app.useGlobalFilters(new HttpExceptionFilter());

    // API prefix (optional - uncomment if needed)
    // app.setGlobalPrefix('api');

    const port = configService.get<number>('PORT') || 3000;
    const nodeEnv = configService.get<string>('NODE_ENV') || 'development';

    await app.listen(port);

    logger.log(`🚀 Application running on: http://localhost:${port}`);
    logger.log(`📚 Environment: ${nodeEnv}`);
    logger.log(`🔒 CORS enabled for: ${corsOrigin}`);
}

bootstrap();
