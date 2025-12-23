import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';

/**
 * Root application module
 * Configures global modules and imports feature modules
 */
@Module({
    imports: [
        // Global configuration module - loads environment variables
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        // TypeORM configuration with Supabase PostgreSQL
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get<string>('DATABASE_HOST') || 'db.bhctnhxbkmbybdbkeyec.supabase.co',
                port: configService.get<number>('DATABASE_PORT') || 5432,
                username: configService.get<string>('DATABASE_USER') || 'postgres',
                password: configService.get<string>('DATABASE_PASSWORD') || '7286027547Rr@',
                database: configService.get<string>('DATABASE_NAME') || 'postgres',
                entities: [__dirname + '/**/*.entity{.ts,.js}'],
                synchronize: true, // Auto-create tables in development (disable in production)
                ssl: {
                    rejectUnauthorized: false, // Required for Supabase connection
                },
                logging: configService.get<string>('NODE_ENV') === 'development',
                autoLoadEntities: true, // Automatically load entities from modules
            }),
            inject: [ConfigService],
        }),

        // Feature modules
        AuthModule,
        UsersModule,
        TasksModule,
    ],
})
export class AppModule { }
