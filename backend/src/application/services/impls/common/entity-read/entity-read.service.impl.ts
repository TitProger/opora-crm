import { EntityManager, EntityName, FilterQuery, Populate } from '@mikro-orm/core';

import { AppErrors } from '../../../../errors';
import { NotFoundAppException } from '../../../../../common/exceptions/not-found.exception';
import { BadRequestAppException } from '../../../../../common/exceptions/bad-request.exception';
import { BaseRepository, PersistableEntity } from '../../../../../domain/repositories/common/base.repository';
import {
    CrudServiceErrors,
    FindByFilterOptions,
    GetByFilterOptions,
    GetByIdOptions,
    GetWithOptions,
    PersistOptions,
} from '../../../contracts/common/crud.service';
import { EntityReadService } from '../../../contracts/common/entity-read.service';

export class EntityReadServiceImpl<TEntity extends PersistableEntity, TRepository extends BaseRepository<TEntity>>
    implements EntityReadService<TEntity>
{
    protected readonly errors: CrudServiceErrors = {
        notFound: AppErrors.lead.notFound,
    };

    protected readonly detailPopulate?: readonly string[];

    constructor(protected readonly repository: TRepository) {}

    protected resolvePersistOptions(options?: PersistOptions): { em: EntityManager; shouldFlush: boolean } {
        return {
            em: this.resolveEntityManager(options?.em),
            shouldFlush: options?.flush ?? true,
        };
    }

    protected resolveEntityManager(em?: EntityManager): EntityManager {
        return em ?? this.repository.getEntityManager();
    }

    async findByFilter(where: FilterQuery<TEntity>, options?: FindByFilterOptions<TEntity>): Promise<TEntity | null> {
        this.ensureFilterIsNotEmpty(where);

        const em = options?.em ?? this.repository.getEntityManager();

        return em.findOne(this.repository.getEntityName() as EntityName<TEntity>, where, {
            populate: options?.populate as Populate<TEntity> | undefined,
        });
    }

    async getByFilter(where: FilterQuery<TEntity>, options?: GetByFilterOptions<TEntity>): Promise<TEntity> {
        const entity = await this.findByFilter(where, options);

        if (!entity) {
            throw new NotFoundAppException(options?.error?.message ?? this.errors.notFound.message, {
                code: options?.error?.code ?? this.errors.notFound.code,
                details: options?.error?.details ?? where,
            });
        }

        return entity;
    }

    async existsByFilter(filters: Record<string, unknown>): Promise<boolean> {
        this.ensureFilterIsNotEmpty(filters);

        return this.repository.existsByFilter(filters);
    }

    async getById(id: string, options?: GetByIdOptions<TEntity>): Promise<TEntity> {
        return this.getByFilter({ id } as FilterQuery<TEntity>, {
            ...options,
            error: {
                message: options?.error?.message ?? `${this.errors.notFound.message} [ID: ${id}]`,
                code: options?.error?.code,
                details: options?.error?.details ?? { id },
            },
        });
    }

    async findById(id: string, em?: EntityManager): Promise<TEntity | null> {
        return this.findByFilter({ id } as FilterQuery<TEntity>, { em });
    }

    async getByIdWithDetails(id: string, options?: GetWithOptions): Promise<TEntity> {
        return this.getById(id, {
            populate: this.detailPopulate,
            error: options?.error,
            em: options?.em,
        });
    }

    private ensureFilterIsNotEmpty(filters?: FilterQuery<TEntity> | Record<string, unknown>): void {
        if (!filters || Object.keys(filters).length === 0) {
            throw new BadRequestAppException(AppErrors.lead.emptyFilter.message, {
                code: AppErrors.lead.emptyFilter.code,
            });
        }
    }
}
