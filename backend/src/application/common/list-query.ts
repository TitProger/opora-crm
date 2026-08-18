/**
 * Базовый query для list (page / limit / offset / sort).
 * Любые остальные поля query — фильтры по колонкам.
 */
export type ListQuery = {
    page?: number;
    limit?: number;
    offset?: number;
    /** JSON-строка, например `{"createdAt":"desc"}` или `{"name":"asc"}` */
    sort?: string;
};

export type ListResult<TEntity> = {
    items: TEntity[];
    page: number;
    limit: number;
    total: number;
};
