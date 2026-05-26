import type { QueryHandler } from "../core/query-bus.js";
import type { GetUserRequestsQuery } from "../queries/get-user-requests.query.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { CleaningRequest } from "../types.js";

export class GetUserRequestsHandler implements QueryHandler<GetUserRequestsQuery, CleaningRequest[]> {
  constructor(private readonly requests: RequestRepository) {}

  execute(query: GetUserRequestsQuery) {
    return this.requests.forUser(query.userId);
  }
}
