import type { PageInfo } from './api-response.interface';

export interface ServiceResult<TData = unknown, TCount = unknown> {
    data: TData;
    page?: PageInfo;
    count?: TCount;
}
