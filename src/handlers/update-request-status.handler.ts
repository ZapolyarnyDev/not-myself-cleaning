import type { UpdateRequestStatusCommand } from "../commands/update-request-status.command.js";
import type { CommandHandler } from "../core/command-bus.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { CleaningRequest } from "../types.js";
import { canChangeStatus } from "../validators.js";

export class UpdateRequestStatusHandler implements CommandHandler<UpdateRequestStatusCommand, CleaningRequest | undefined> {
  constructor(private readonly requests: RequestRepository) {}

  async execute(command: UpdateRequestStatusCommand) {
    const current = await this.requests.findById(command.id);

    if (!current) {
      throw new Error("Заявка не найдена.");
    }

    const transition = canChangeStatus(current.status, command.status);
    if (!transition.ok) {
      throw new Error(transition.error);
    }

    return this.requests.updateStatus(command.id, command.status, command.comment);
  }
}
