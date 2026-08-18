import { Entity, PrimaryKey } from '@mikro-orm/core';
import { randomUUID } from 'crypto';

import { BaseAuditEntity } from './base-audit.entity';

@Entity({ abstract: true })
export abstract class BaseEntity extends BaseAuditEntity {
    @PrimaryKey({ type: 'uuid' })
    readonly id: string = randomUUID();
}
