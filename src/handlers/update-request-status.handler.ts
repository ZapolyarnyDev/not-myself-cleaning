import type { UpdateRequestStatusCommand } from "../commands/update-request-status.command.js";
import type { CommandHandler } from "../core/command-bus.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { CleaningRequest } from "../types.js";

export class UpdateRequestStatusHandler implements CommandHandler<UpdateRequestStatusCommand, CleaningRequest | undefined> {
  constructor(private readonly requests: RequestRepository) {}

  execute(command: UpdateRequestStatusCommand) {
    return this.requests.updateStatus(command.id, command.status, command.cancelReason);
  }
}
