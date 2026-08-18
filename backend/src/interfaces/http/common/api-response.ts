import type { ApiError, ApiResponse, ApiResponseOptions, ApiStatus, PageInfo } from './api-response.interface';
import { ApiStatuses } from './api-response.interface';

export * from './api-response.interface';

export function createApiResponse<TData = unknown, TCount = unknown>(
    status: ApiStatus,
    data: TData | null,
    message = 'OK',
    options: ApiResponseOptions<TCount> = {},
): ApiResponse<TData, TCount> {
    const base: ApiResponse<TData, TCount> = {
        status,
        data,
        message,
    };

    if (options.page) {
        base.page = processPagination(options.page);
    }

    if (options.count !== undefined) {
        base.count = options.count;
    }

    if (options.requestId) {
        base.requestId = options.requestId;
    }

    if (status === ApiStatuses.Error) {
        base.error = normalizeError(options.error ?? new Error(message || 'Error'));
    }

    return base;
}

function normalizeError(source: unknown): ApiError {
    const error = source instanceof Error ? source : new Error(String(source));

    return {
        name: error.name,
        message: error.message,
        code: (error as { code?: string | number }).code,
        context: (error as { context?: unknown }).context,
    };
}

function processPagination(pageInfo: PageInfo): PageInfo {
    const page = Number(pageInfo.page);
    const limit = Number(pageInfo.limit);
    const total = Number(pageInfo.total);
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return { page, limit, total, totalPages };
}
