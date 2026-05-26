import type { RegisterUserCommand } from "../commands/register-user.command.js";
import type { CommandHandler } from "../core/command-bus.js";
import type { UserRepository } from "../repositories/user.repository.js";
import type { User } from "../types.js";

export class RegisterUserHandler implements CommandHandler<RegisterUserCommand, User> {
  constructor(private readonly users: UserRepository) {}

  execute(command: RegisterUserCommand) {
    return this.users.create(command.data);
  }
}
