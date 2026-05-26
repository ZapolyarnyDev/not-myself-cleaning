export interface QueryHandler<TQuery, TResult> {
  execute(query: TQuery): TResult | Promise<TResult>;
}

type QueryType<TQuery> = new (...args: any[]) => TQuery;

export class QueryBus {
  private readonly handlers = new Map<QueryType<unknown>, QueryHandler<unknown, unknown>>();

  register<TQuery, TResult>(
    queryType: QueryType<TQuery>,
    handler: QueryHandler<TQuery, TResult>,
  ) {
    this.handlers.set(
      queryType as QueryType<unknown>,
      handler as QueryHandler<unknown, unknown>,
    );

    return this;
  }

  execute<TQuery, TResult>(query: TQuery): TResult | Promise<TResult> {
    const queryType = query?.constructor as QueryType<unknown>;
    const handler = this.handlers.get(queryType);

    if (!handler) {
      throw new Error(`Query handler is not registered: ${queryType.name}`);
    }

    return handler.execute(query) as TResult | Promise<TResult>;
  }
}
