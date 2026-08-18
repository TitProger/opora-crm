import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';

import mikroOrmConfig from '../common/config/mikro-orm/mikro-orm.config';
import { MigrationService } from '../common/config/mikro-orm/migration.service';
import { LeadEntity } from '../domain/entities/lead/lead.entity';
import { REPOSITORY_TOKENS } from '../domain/repositories/repository.tokens';
import { LeadRepository } from './database/postgres/repositories/lead/lead.repository';

@Module({
    imports: [
        MikroOrmModule.forRoot(mikroOrmConfig),
        MikroOrmModule.forFeature([LeadEntity]),
    ],
    providers: [
        MigrationService,
        {
            provide: REPOSITORY_TOKENS.LEAD_REPOSITORY,
            useClass: LeadRepository,
        },
    ],
    exports: [MikroOrmModule, MigrationService, REPOSITORY_TOKENS.LEAD_REPOSITORY],
})
export class InfrastructureModule {}
