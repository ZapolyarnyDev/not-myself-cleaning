import { statusLabels } from "../constants.js";
import { UpdateRequestStatusCommand } from "../commands/update-request-status.command.js";
import type { CommandBus } from "../core/command-bus.js";
import type { QueryBus } from "../core/query-bus.js";
import type { Renderer } from "../http/renderer.js";
import { formData, values } from "../http/request.js";
import { GetAllRequestsQuery } from "../queries/get-all-requests.query.js";
import type { AuthContext, CleaningRequest } from "../types.js";
import { validateStatus } from "../validators.js";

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
    const validation = validateStatus(values(body));

    if (!validation.ok) {
      await this.render(res, currentUser, validation.error, 422);
      return;
    }

    try {
      await this.commandBus.execute(
        new UpdateRequestStatusCommand(validation.data.id, validation.data.status, validation.data.comment),
      );
    } catch (error) {
      await this.render(res, currentUser, error instanceof Error ? error.message : "Не удалось обновить статус.", 422);
      return;
    }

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
