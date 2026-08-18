export interface EntityMapper<TEntity, TDto> {
    toDto(entity: TEntity): TDto;
    toDtoList(entities: TEntity[]): TDto[];
}
