export type ApiStatus = 'success' | 'error';

export const ApiStatuses = {
    Success: 'success',
    Error: 'error',
} as const satisfies Record<string, ApiStatus>;

export type PageInfo = {
    page: number;
    limit: number;
    total: number;
    totalPages?: number;
};

export type ApiError = {
    name: string;
    message: string;
    code?: string | number;
    context?: unknown;
};

export type ApiResponse<TData = unknown, TCount = unknown> = {
    status: ApiStatus;
    message: string;
    data: TData | null;
    requestId?: string;
    page?: PageInfo;
    count?: TCount;
    error?: ApiError;
};

export type ApiResponseOptions<TCount = unknown> = {
    page?: PageInfo;
    count?: TCount;
    requestId?: string;
    error?: unknown;
};
