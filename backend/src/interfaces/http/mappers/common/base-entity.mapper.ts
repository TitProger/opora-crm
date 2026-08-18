import { BaseEntity } from '../../../../domain/entities/common/base.entity';
import { EntityMapper } from './entity-mapper.interface';

export abstract class BaseEntityMapper<TEntity extends BaseEntity, TDto> implements EntityMapper<TEntity, TDto> {
    abstract toDto(entity: TEntity): TDto;

    toDtoList(entities: TEntity[]): TDto[] {
        return entities.map((entity) => this.toDto(entity));
    }

    protected mapTimestamps(entity: BaseEntity): { createdAt: string; updatedAt: string } {
        return {
            createdAt: this.toIsoDate(entity.createdAt),
            updatedAt: this.toIsoDate(entity.updatedAt ?? entity.createdAt),
        };
    }

    protected toIsoDate(value: Date | string | null | undefined): string {
        if (value instanceof Date) {
            return value.toISOString();
        }

        if (typeof value === 'string' && value.length > 0) {
            const parsed = new Date(value);

            if (!Number.isNaN(parsed.getTime())) {
                return parsed.toISOString();
            }
        }

        return new Date().toISOString();
    }
}
