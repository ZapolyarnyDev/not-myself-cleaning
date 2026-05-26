import type { QueryHandler } from "../core/query-bus.js";
import type { GetAllRequestsQuery } from "../queries/get-all-requests.query.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { CleaningRequest } from "../types.js";

export class GetAllRequestsHandler implements QueryHandler<GetAllRequestsQuery, CleaningRequest[]> {
  constructor(private readonly requests: RequestRepository) {}

  execute() {
    return this.requests.all();
  }
}
