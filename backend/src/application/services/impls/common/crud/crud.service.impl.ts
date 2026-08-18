import { EntityName, FilterQuery, Populate } from '@mikro-orm/core';

import { BaseEntity } from '../../../../../domain/entities/common/base.entity';
import { BaseRepository } from '../../../../../domain/repositories/common/base.repository';
import { ListQuery, ListResult } from '../../../../common/list-query';
import { normalizePagination } from '../../../../common/pagination.helper';
import { parseSort } from '../../../../common/parse-sort';
import { CrudService, PersistOptions } from '../../../contracts/common/crud.service';
import { EntityReadServiceImpl } from '../entity-read/entity-read.service.impl';

const LIST_META_KEYS = new Set(['page', 'limit', 'offset', 'sort']);

/**
 * Базовый CRUD поверх репозитория.
 * list принимает page / limit / offset / sort и любые поля фильтра.
 */
export class CrudServiceImpl<
        TEntity extends BaseEntity,
        TRepository extends BaseRepository<TEntity>,
        TQuery extends ListQuery = ListQuery,
        TCreateDto = Partial<TEntity>,
        TUpdateDto = Partial<TEntity>,
    >
    extends EntityReadServiceImpl<TEntity, TRepository>
    implements CrudService<TEntity, TQuery, TCreateDto, TUpdateDto>
{
    async list(
        query: TQuery,
        options?: { populate?: Populate<TEntity, string> | readonly string[] },
    ): Promise<ListResult<TEntity>> {
        const { page, limit, offset } = normalizePagination(query);
        const orderBy = parseSort(query.sort);
        const where = this.buildListWhere(query);

        const [items, total] = await this.repository.findAndCount(where, {
            limit,
            offset,
            orderBy: orderBy as never,
            populate: options?.populate as Populate<TEntity> | undefined,
        });

        return { items, page, limit, total };
    }

    async listWithDetails(query: TQuery): Promise<ListResult<TEntity>> {
        return this.list(query, { populate: this.detailPopulate });
    }

    async create(dto: TCreateDto, options?: PersistOptions): Promise<TEntity> {
        const { em, shouldFlush } = this.resolvePersistOptions(options);
        const entity = em.create(this.repository.getEntityName() as EntityName<TEntity>, dto as never);

        em.persist(entity);

        if (shouldFlush) {
            await em.flush();
        }

        return entity;
    }

    async update(id: string, dto: TUpdateDto, options?: PersistOptions): Promise<TEntity> {
        const { em, shouldFlush } = this.resolvePersistOptions(options);
        const entity = await this.getById(id, { em });

        em.assign(entity, dto as never);
        em.persist(entity);

        if (shouldFlush) {
            await em.flush();
        }

        return entity;
    }

    async patch(id: string, dto: TUpdateDto, options?: PersistOptions): Promise<TEntity> {
        const { em, shouldFlush } = this.resolvePersistOptions(options);
        const entity = await this.getById(id, { em });

        await this.applyPatchDto(entity, dto, options);
        em.persist(entity);

        if (shouldFlush) {
            await em.flush();
        }

        return entity;
    }

    async delete(id: string, options?: PersistOptions): Promise<{ id: string }> {
        const { em, shouldFlush } = this.resolvePersistOptions(options);
        const entity = await this.getById(id, { em });

        em.remove(entity);

        if (shouldFlush) {
            await em.flush();
        }

        return { id };
    }

    protected async applyPatchDto(entity: TEntity, dto: TUpdateDto, _options?: PersistOptions): Promise<void> {
        for (const key of Object.keys(dto as object) as (keyof TUpdateDto)[]) {
            if (dto[key] !== undefined) {
                (entity as Record<string, unknown>)[key as string] = dto[key];
            }
        }
    }

    /**
     * Фильтры list: всё из query, кроме page/limit/offset/sort.
     * Переопределяй в наследнике для `$ilike`.
     */
    protected buildListWhere(query: TQuery): FilterQuery<TEntity> {
        return Object.fromEntries(
            Object.entries(query as Record<string, unknown>).filter(
                ([key, value]) => !LIST_META_KEYS.has(key) && value !== undefined && value !== '',
            ),
        ) as FilterQuery<TEntity>;
    }
}
