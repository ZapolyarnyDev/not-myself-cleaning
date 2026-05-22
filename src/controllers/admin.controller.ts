import { statusLabels } from "../constants.js";
import type { Renderer } from "../http/renderer.js";
import { formData } from "../http/request.js";
import type { RequestRepository } from "../repositories/request.repository.js";
import type { AuthContext, RequestStatus } from "../types.js";

export class AdminController {
  constructor(
    private readonly renderer: Renderer,
    private readonly requests: RequestRepository,
  ) {}

  index({ res, currentUser }: AuthContext) {
    return this.render(res, currentUser);
  }

  async updateStatus({ req, res, currentUser }: AuthContext) {
    const body = await formData(req);
    const id = body.get("id") ?? "";
    const status = body.get("status") as RequestStatus | null;
    const cancelReason = body.get("cancelReason")?.trim() ?? "";

    if (!status || !(status in statusLabels)) {
      this.renderer.redirect(res, "/admin");
      return;
    }

    if (status === "cancelled" && !cancelReason) {
      await this.render(res, currentUser, "Для отмены заявки укажите причину.", 422);
      return;
    }

    this.requests.updateStatus(id, status, cancelReason);
    this.renderer.redirect(res, "/admin");
  }

  private render(
    res: AuthContext["res"],
    currentUser: AuthContext["currentUser"],
    error = "",
    statusCode = 200,
  ) {
    return this.renderer.page(res, "admin", {
      title: "Админ-панель",
      currentUser,
      requests: this.requests.all(),
      statusLabels,
      error,
    }, statusCode);
  }
}
