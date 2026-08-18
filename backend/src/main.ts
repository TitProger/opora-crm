import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { config } from 'dotenv';

import { AppModule } from './app.module';
import { Envs } from './common/envs/env';
import { MigrationService } from './common/config/mikro-orm/migration.service';

config();

async function bootstrap(): Promise<void> {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix('api');
    app.enableCors({
        origin: Envs.app.corsOrigin,
        credentials: true,
    });

    app.use((req: { id?: string; headers: Record<string, string | string[] | undefined> }, _res: unknown, next: () => void) => {
        req.id = String(req.headers['x-request-id'] ?? randomUUID());
        next();
    });

    const swagger = new DocumentBuilder()
        .setTitle('Leads Service')
        .setDescription('MVP учёта заявок + адаптеры CRM (Bitrix24, amoCRM, HubSpot)')
        .setVersion('0.1.0')
        .build();

    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));

    if (Envs.postgres.migrationsRun) {
        const migrationService = app.get(MigrationService);
        await migrationService.migrate();
    }

    await app.listen(Envs.app.port, Envs.app.host);
}

bootstrap();
