import { statusLabels } from "../constants.js";
import { UpdateRequestStatusCommand } from "../commands/update-request-status.command.js";
import type { CommandBus } from "../core/command-bus.js";
import type { QueryBus } from "../core/query-bus.js";
import type { Renderer } from "../http/renderer.js";
import { formData } from "../http/request.js";
import { GetAllRequestsQuery } from "../queries/get-all-requests.query.js";
import type { AuthContext, CleaningRequest, RequestStatus } from "../types.js";

export class AdminController {
  constructor(
    private readonly renderer: Renderer,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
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

    await this.commandBus.execute(new UpdateRequestStatusCommand(id, status, cancelReason));
    this.renderer.redirect(res, "/admin");
  }

  private async render(
    res: AuthContext["res"],
    currentUser: AuthContext["currentUser"],
    error = "",
    statusCode = 200,
  ) {
    const requests = await this.queryBus.execute<GetAllRequestsQuery, CleaningRequest[]>(new GetAllRequestsQuery());

    return this.renderer.page(res, "admin", {
      title: "Админ-панель",
      currentUser,
      requests,
      statusLabels,
      error,
    }, statusCode);
  }
}
