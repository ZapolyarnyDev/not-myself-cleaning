import type { IncomingMessage, ServerResponse } from "node:http";

export type User = {
  id: string;
  login: string;
  password: string;
  fullName: string;
  phone: string;
  email: string;
};

export type RequestStatus = "new" | "in_work" | "done" | "cancelled";

export type CleaningRequest = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  contact: string;
  service: string;
  dateTime: string;
  payment: string;
  status: RequestStatus;
  cancelReason: string;
  createdAt: string;
};

export type CurrentUser = Pick<User, "id" | "login" | "fullName" | "phone" | "email"> & {
  isAdmin: boolean;
};

export type RequestContext = {
  req: IncomingMessage;
  res: ServerResponse;
  url: URL;
  currentUser?: CurrentUser;
};

export type AuthContext = RequestContext & {
  currentUser: CurrentUser;
};

export type Handler<TContext extends RequestContext = RequestContext> = (
  context: TContext,
) => Promise<void> | void;
