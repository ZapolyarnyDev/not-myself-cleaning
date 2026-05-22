import { randomUUID } from "node:crypto";
import type { User } from "../types.js";

export class UserRepository {
  private readonly users: User[] = [];

  create(data: Omit<User, "id">) {
    const user = { id: randomUUID(), ...data };
    this.users.push(user);
    return user;
  }

  existsLogin(login: string) {
    return login === "adminka" || this.users.some((user) => user.login === login);
  }

  findByCredentials(login: string, password: string) {
    return this.users.find((user) => user.login === login && user.password === password);
  }
}
