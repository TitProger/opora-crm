import { Injectable } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/core';

@Injectable()
export class MigrationService {
    constructor(private readonly orm: MikroORM) {}

    async migrate(): Promise<void> {
        await this.orm.getMigrator().up();
    }
}
