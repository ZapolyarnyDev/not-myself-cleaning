import { randomUUID } from "node:crypto";
import type { CleaningRequest, CurrentUser, RequestStatus } from "../types.js";

type RequestInput = Pick<CleaningRequest, "address" | "contact" | "service" | "dateTime" | "payment">;

export class RequestRepository {
  private readonly requests: CleaningRequest[] = [];

  all() {
    return this.requests;
  }

  forUser(userId: string) {
    return this.requests.filter((request) => request.userId === userId);
  }

  create(user: CurrentUser, data: RequestInput) {
    const request: CleaningRequest = {
      id: randomUUID(),
      userId: user.id,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      ...data,
      status: "new",
      cancelReason: "",
      createdAt: new Date().toLocaleString("ru-RU"),
    };

    this.requests.unshift(request);
    return request;
  }

  updateStatus(id: string, status: RequestStatus, cancelReason = "") {
    const request = this.requests.find((item) => item.id === id);
    if (!request) return undefined;

    request.status = status;
    request.cancelReason = status === "cancelled" ? cancelReason : "";
    return request;
  }
}
