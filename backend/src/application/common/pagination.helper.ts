import { ListQuery } from './list-query';
import { BadRequestAppException } from '../../common/exceptions/bad-request.exception';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * Нормализует пагинацию. Можно передать page+limit или offset+limit.
 */
export function normalizePagination(query: ListQuery): {
    page: number;
    limit: number;
    offset: number;
} {
    const limit = toPositiveInt(query.limit ?? DEFAULT_LIMIT, 'limit');

    if (limit > MAX_LIMIT) {
        throw new BadRequestAppException(`limit не может быть больше ${MAX_LIMIT}`, {
            code: 'INVALID_PAGINATION_LIMIT',
        });
    }

    if (query.offset !== undefined && query.offset !== null) {
        const offset = toNonNegativeInt(query.offset, 'offset');
        const page = Math.floor(offset / limit) + 1;

        return { page, limit, offset };
    }

    const page = toPositiveInt(query.page ?? DEFAULT_PAGE, 'page');
    const offset = (page - 1) * limit;

    return { page, limit, offset };
}

function toPositiveInt(value: unknown, field: string): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 1) {
        throw new BadRequestAppException(`Некорректное значение ${field}`, {
            code: 'INVALID_PAGINATION_PARAM',
            details: { field, value },
        });
    }

    return parsed;
}

function toNonNegativeInt(value: unknown, field: string): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < 0) {
        throw new BadRequestAppException(`Некорректное значение ${field}`, {
            code: 'INVALID_PAGINATION_PARAM',
            details: { field, value },
        });
    }

    return parsed;
}
