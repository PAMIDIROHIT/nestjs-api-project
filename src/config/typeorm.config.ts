import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * TypeORM configuration factory
 * Provides database configuration for PostgreSQL (Supabase)
 */
export const typeOrmConfig = (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DATABASE_HOST || 'db.bhctnhxbkmbybdbkeyec.supabase.co',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || '7286027547Rr@',
    database: process.env.DATABASE_NAME || 'postgres',
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: process.env.NODE_ENV !== 'production', // Only sync in development
    ssl: {
        rejectUnauthorized: false, // Required for Supabase connection
    },
    logging: process.env.NODE_ENV === 'development',
    autoLoadEntities: true,
    // Connection pool settings for production
    extra: {
        max: 20, // Maximum number of connections in the pool
        idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
        connectionTimeoutMillis: 10000, // Return an error after 10 seconds if connection not established
    },
});

export default typeOrmConfig;
