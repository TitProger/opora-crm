import { Entity, Enum, Property } from '@mikro-orm/core';

import { LeadStatus } from '../../enums/lead-status.enum';
import { BaseEntity } from '../common/base.entity';

@Entity({ tableName: 'leads' })
export class LeadEntity extends BaseEntity {
    @Property({ type: 'varchar', length: 255 })
    name!: string;

    @Property({ type: 'varchar', length: 32 })
    phone!: string;

    @Property({ type: 'text', nullable: true })
    comment!: string | null;

    @Property({ type: 'varchar', length: 255 })
    source!: string;

    @Enum({ items: () => LeadStatus, nativeEnumName: 'lead_status' })
    status: LeadStatus = LeadStatus.NEW;
}
