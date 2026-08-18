import { EntityManager } from '@mikro-orm/core';

import { PersistableEntity } from '../../../../domain/repositories/common/base.repository';
import { FindByFilterOptions, GetByFilterOptions, GetByIdOptions, GetWithOptions } from './crud.service';

export interface EntityReadService<TEntity extends PersistableEntity> {
    getById(id: string, options?: GetByIdOptions<TEntity>): Promise<TEntity>;
    findById(id: string, em?: EntityManager): Promise<TEntity | null>;
    findByFilter(where: FilterQueryLike<TEntity>, options?: FindByFilterOptions<TEntity>): Promise<TEntity | null>;
    getByFilter(where: FilterQueryLike<TEntity>, options?: GetByFilterOptions<TEntity>): Promise<TEntity>;
    existsByFilter(filters: Record<string, unknown>): Promise<boolean>;
    getByIdWithDetails(id: string, options?: GetWithOptions): Promise<TEntity>;
}

type FilterQueryLike<TEntity> = import('@mikro-orm/core').FilterQuery<TEntity>;
