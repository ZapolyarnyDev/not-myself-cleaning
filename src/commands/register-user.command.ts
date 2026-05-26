import type { User } from "../types.js";

export type RegisterUserInput = Omit<User, "id">;

export class RegisterUserCommand {
  constructor(public readonly data: RegisterUserInput) {}
}
