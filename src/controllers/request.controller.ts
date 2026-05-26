import { payments, services, statusLabels } from "../constants.js";
import { CreateCleaningRequestCommand } from "../commands/create-cleaning-request.command.js";
import type { CommandBus } from "../core/command-bus.js";
import type { QueryBus } from "../core/query-bus.js";
import type { Renderer } from "../http/renderer.js";
import { formData, hasEmpty, values } from "../http/request.js";
import { GetAllRequestsQuery } from "../queries/get-all-requests.query.js";
import { GetUserRequestsQuery } from "../queries/get-user-requests.query.js";
import type { AuthContext, CleaningRequest } from "../types.js";

export class RequestController {
  constructor(
    private readonly renderer: Renderer,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  async index({ res, currentUser }: AuthContext) {
    const items = currentUser.isAdmin
      ? await this.queryBus.execute<GetAllRequestsQuery, CleaningRequest[]>(new GetAllRequestsQuery())
      : await this.queryBus.execute<GetUserRequestsQuery, CleaningRequest[]>(new GetUserRequestsQuery(currentUser.id));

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

    await this.commandBus.execute(new CreateCleaningRequestCommand(currentUser, {
      address: body.get("address")!.trim(),
      contact: body.get("contact")!.trim(),
      service: body.get("service")!.trim(),
      dateTime: body.get("dateTime")!.trim(),
      payment: body.get("payment")!.trim(),
    }));

    this.renderer.redirect(res, "/requests");
  }
}
