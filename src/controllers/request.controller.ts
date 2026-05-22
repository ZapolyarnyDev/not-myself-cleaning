import { payments, services, statusLabels } from "../constants.js";
import type { Renderer } from "../http/renderer.js";
import { formData, hasEmpty, values } from "../http/request.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { AuthContext } from "../types.js";

export class RequestController {
  constructor(
    private readonly renderer: Renderer,
    private readonly requests: RequestRepository,
  ) {}

  index({ res, currentUser }: AuthContext) {
    const items = currentUser.isAdmin ? this.requests.all() : this.requests.forUser(currentUser.id);
    return this.renderer.page(res, "requests", {
      title: "Мои заявки",
      currentUser,
      requests: items,
      statusLabels,
    });
  }

  newPage({ res, currentUser }: AuthContext) {
    return this.renderer.page(res, "new-request", {
      title: "Новая заявка",
      currentUser,
      services,
      payments,
      values: { contact: `${currentUser.phone}, ${currentUser.email}` },
      error: "",
    });
  }

  async create({ req, res, currentUser }: AuthContext) {
    const body = await formData(req);
    const data = values(body);
    const fields = ["address", "contact", "service", "dateTime", "payment"];

    if (hasEmpty(body, fields)) {
      await this.renderer.page(res, "new-request", {
        title: "Новая заявка",
        currentUser,
        services,
        payments,
        values: data,
        error: "Заполните все поля заявки.",
      }, 422);
      return;
    }

    this.requests.create(currentUser, {
      address: body.get("address")!.trim(),
      contact: body.get("contact")!.trim(),
      service: body.get("service")!.trim(),
      dateTime: body.get("dateTime")!.trim(),
      payment: body.get("payment")!.trim(),
    });
    this.renderer.redirect(res, "/requests");
  }
}
