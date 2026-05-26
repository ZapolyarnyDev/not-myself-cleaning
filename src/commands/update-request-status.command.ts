import type { RequestStatus } from "../types.js";

export class UpdateRequestStatusCommand {
  constructor(
    public readonly id: string,
    public readonly status: RequestStatus,
    public readonly cancelReason: string,
  ) {}
}
