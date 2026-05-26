import type { QueryHandler } from "../core/query-bus.js";
import type { UserLoginExistsQuery } from "../queries/user-login-exists.query.js";
import type { UserRepository } from "../repositories/user.repository.js";

export class UserLoginExistsHandler implements QueryHandler<UserLoginExistsQuery, boolean> {
  constructor(private readonly users: UserRepository) {}

  execute(query: UserLoginExistsQuery) {
    return this.users.existsLogin(query.login);
  }
}
