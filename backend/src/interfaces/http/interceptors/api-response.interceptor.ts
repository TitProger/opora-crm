import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { createApiResponse, ApiResponse, ApiStatuses } from '../common/api-response';
import { ServiceResult } from '../common/service-result.interface';

@Injectable()
export class ApiResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
    intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
        const request = context.switchToHttp().getRequest();
        const requestId = request?.id ?? request?.headers?.['x-request-id'];

        return next.handle().pipe(
            map((raw: ServiceResult<T> | T) => {
                const maybe = raw as ServiceResult<T> | T;
                const hasWrapper = maybe && typeof maybe === 'object' && 'data' in maybe;
                const data = hasWrapper ? (maybe as ServiceResult<T>).data : (raw as T);
                const page = hasWrapper ? (maybe as ServiceResult<T>).page : undefined;
                const count = hasWrapper ? (maybe as ServiceResult<T>).count : undefined;

                return createApiResponse(ApiStatuses.Success, (data ?? null) as T | null, 'OK', {
                    requestId,
                    page,
                    count,
                });
            }),
        );
    }
}
