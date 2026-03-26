export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const getPaginationParams = (
  page?: number,
  limit?: number,
): PaginationParams => {
  const defaultPage = 1;
  const defaultLimit = 10;

  const validPage = page && page > 0 ? page : defaultPage;
  const validLimit = limit && limit > 0 ? Math.min(limit, 100) : defaultLimit;

  return {
    page: validPage,
    limit: validLimit,
  };
};

export const getOffset = (page: number, limit: number): number => {
  return (page - 1) * limit;
};
