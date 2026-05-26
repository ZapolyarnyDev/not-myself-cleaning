import type { QueryHandler } from "../core/query-bus.js";
import type { FindUserByCredentialsQuery } from "../queries/find-user-by-credentials.query.js";
import type { UserRepository } from "../repositories/user.repository.js";
import type { User } from "../types.js";

export class FindUserByCredentialsHandler implements QueryHandler<FindUserByCredentialsQuery, User | undefined> {
  constructor(private readonly users: UserRepository) {}

  execute(query: FindUserByCredentialsQuery) {
    return this.users.findByCredentials(query.login, query.password);
  }
}
