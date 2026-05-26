import type { CurrentUser } from "../types.js";

export type CreateCleaningRequestInput = {
  address: string;
  contact: string;
  service: string;
  dateTime: string;
  payment: string;
};

export class CreateCleaningRequestCommand {
  constructor(
    public readonly user: CurrentUser,
    public readonly data: CreateCleaningRequestInput,
  ) {}
}
