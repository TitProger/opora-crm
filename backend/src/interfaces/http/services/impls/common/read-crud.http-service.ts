import { ListQuery, ListResult } from '../../../../../application/common/list-query';
import { CrudService } from '../../../../../application/services/contracts/common/crud.service';
import { PersistableEntity } from '../../../../../domain/repositories/common/base.repository';
import { ServiceResult } from '../../../common/service-result.interface';
import { EntityMapper } from '../../../mappers/common/entity-mapper.interface';
import { ReadCrudHttpService } from '../../contracts/common/read-crud-http-service.interface';

export abstract class ReadCrudHttpServiceImpl<
    TEntity extends PersistableEntity,
    TDto,
    TQuery extends ListQuery = ListQuery,
    TApplicationService extends CrudService<TEntity, TQuery, any, any> = CrudService<TEntity, TQuery>,
> implements ReadCrudHttpService<TDto, TQuery>
{
    constructor(
        protected readonly service: TApplicationService,
        protected readonly mapper: EntityMapper<TEntity, TDto>,
    ) {}

    async list(query: TQuery): Promise<ServiceResult<TDto[]>> {
        const result: ListResult<TEntity> = await this.service.list(query);

        return this.toListResult(result);
    }

    async getById(id: string): Promise<ServiceResult<TDto>> {
        const entity = await this.service.getById(id);

        return { data: this.mapper.toDto(entity) };
    }

    protected toListResult(result: ListResult<TEntity>): ServiceResult<TDto[]> {
        return {
            data: this.mapper.toDtoList(result.items),
            page: {
                page: result.page,
                limit: result.limit,
                total: result.total,
            },
        };
    }
}
