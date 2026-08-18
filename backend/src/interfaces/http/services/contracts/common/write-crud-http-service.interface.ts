import { ServiceResult } from '../../../common/service-result.interface';

export interface WriteCrudHttpService<TDto, TCreateDto = Partial<TDto>, TUpdateDto = Partial<TDto>> {
    create(dto: TCreateDto): Promise<ServiceResult<TDto>>;
    update(id: string, dto: TUpdateDto): Promise<ServiceResult<TDto>>;
    patch(id: string, dto: TUpdateDto): Promise<ServiceResult<TDto>>;
    delete(id: string): Promise<ServiceResult<{ id: string }>>;
}
