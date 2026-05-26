import type { CommandHandler } from "../core/command-bus.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { CleaningRequest } from "../types.js";
import type { CreateCleaningRequestCommand } from "../commands/create-cleaning-request.command.js";

export class CreateCleaningRequestHandler implements CommandHandler<CreateCleaningRequestCommand, CleaningRequest> {
  constructor(private readonly requests: RequestRepository) {}

  execute(command: CreateCleaningRequestCommand) {
    return this.requests.create(command.user, command.data);
  }
}
