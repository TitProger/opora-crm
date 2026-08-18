import { EntityManager, Populate } from '@mikro-orm/core';

import { PersistableEntity } from '../../../../domain/repositories/common/base.repository';
import { ListQuery, ListResult } from '../../../common/list-query';
import { EntityReadService } from './entity-read.service';

export interface CrudService<
    TEntity extends PersistableEntity,
    TQuery extends ListQuery = ListQuery,
    TCreateDto = Partial<TEntity>,
    TUpdateDto = Partial<TEntity>,
> extends EntityReadService<TEntity> {
    list(
        query: TQuery,
        options?: { populate?: Populate<TEntity, string> | readonly string[] },
    ): Promise<ListResult<TEntity>>;
    listWithDetails(query: TQuery): Promise<ListResult<TEntity>>;
    create(dto: TCreateDto, options?: PersistOptions): Promise<TEntity>;
    update(id: string, dto: TUpdateDto, options?: PersistOptions): Promise<TEntity>;
    patch(id: string, dto: TUpdateDto, options?: PersistOptions): Promise<TEntity>;
    delete(id: string, options?: PersistOptions): Promise<{ id: string }>;
}

export interface GetByIdErrorOptions {
    message?: string;
    code?: string;
    details?: unknown;
}

export interface FindByFilterOptions<TEntity = unknown> {
    populate?: Populate<TEntity, string> | readonly string[];
    em?: EntityManager;
}

export interface GetByFilterOptions<TEntity = unknown> extends FindByFilterOptions<TEntity> {
    error?: GetByIdErrorOptions;
}

export interface GetByIdOptions<TEntity = unknown> extends GetByFilterOptions<TEntity> {}

export type GetWithOptions = Pick<GetByIdOptions, 'error' | 'em'>;

export interface PersistOptions {
    em?: EntityManager;
    flush?: boolean;
}

export interface CrudServiceErrors {
    notFound: ServiceError;
}

export interface ServiceError {
    message: string;
    code: string;
}
