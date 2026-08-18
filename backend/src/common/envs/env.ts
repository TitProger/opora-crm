import { config } from 'dotenv';

config();

function strToBool(value: string | undefined, fallback: boolean): boolean {
    if (value === undefined || value === '') {
        return fallback;
    }

    return value === 'true' || value === '1';
}

export const Envs = {
    app: {
        port: Number(process.env.APP_PORT ?? 3000),
        host: process.env.APP_HOST ?? '0.0.0.0',
        corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
    },
    postgres: {
        host: process.env.POSTGRES_HOST ?? 'localhost',
        port: Number(process.env.POSTGRES_PORT ?? 5432),
        username: process.env.POSTGRES_USER ?? 'leads',
        password: process.env.POSTGRES_PASSWORD ?? 'leads',
        name: process.env.POSTGRES_DB ?? 'leads',
        logging: strToBool(process.env.POSTGRES_LOGGING, false),
        migrationsRun: strToBool(process.env.PG_MIGRATIONS_RUN, true),
    },
};
