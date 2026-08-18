import { Entity, OptionalProps, Property } from '@mikro-orm/core';

@Entity({ abstract: true })
export abstract class BaseAuditEntity {
    [OptionalProps]?: 'createdAt' | 'updatedAt' | string;

    @Property({
        type: 'timestamptz',
        fieldName: 'created_at',
        onCreate: () => new Date(),
        defaultRaw: 'NOW()',
    })
    createdAt!: Date;

    @Property({
        type: 'timestamptz',
        fieldName: 'updated_at',
        nullable: true,
        onUpdate: () => new Date(),
        defaultRaw: 'NOW()',
    })
    updatedAt!: Date | null;
}
