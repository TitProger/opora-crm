import { defineConfig, PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';

import { Envs } from '../../envs/env';
import { BaseRepositoryImpl } from '../../../infrastructure/database/postgres/repositories/common/base.repository.impl';

export default defineConfig({
    allowGlobalContext: true,
    disableIdentityMap: true,
    extensions: [Migrator],
    host: Envs.postgres.host,
    port: Envs.postgres.port,
    user: Envs.postgres.username,
    password: Envs.postgres.password,
    dbName: Envs.postgres.name,
    entities: ['dist/**/*.entity.js'],
    entitiesTs: ['src/**/*.entity.ts'],
    driver: PostgreSqlDriver,
    entityRepository: BaseRepositoryImpl,
    strict: true,
    ignoreUndefinedInQuery: true,
    validate: true,
    forceUtcTimezone: true,
    debug: Envs.postgres.logging,
    migrations: {
        path: './dist/migrations',
        pathTs: './src/migrations',
        snapshot: false,
        tableName: 'mikro_orm_migrations',
        glob: '!(*.d).{js,ts}',
        transactional: true,
        allOrNothing: true,
        emit: 'ts',
        disableForeignKeys: false,
    },
});
