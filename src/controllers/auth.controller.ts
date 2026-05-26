import { RegisterUserCommand } from "../commands/register-user.command.js";
import type { CommandBus } from "../core/command-bus.js";
import type { QueryBus } from "../core/query-bus.js";
import type { Renderer } from "../http/renderer.js";
import { formData, hasEmpty, values } from "../http/request.js";
import { FindUserByCredentialsQuery } from "../queries/find-user-by-credentials.query.js";
import { UserLoginExistsQuery } from "../queries/user-login-exists.query.js";
import type { SessionRepository } from "../repositories/session.repository.js";
import type { RequestContext, User } from "../types.js";

export class AuthController {
  constructor(
    private readonly renderer: Renderer,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly sessions: SessionRepository,
  ) {}

  async home({ req, res }: RequestContext) {
    this.renderer.redirect(res, await this.sessions.current(req) ? "/requests" : "/login");
  }

  registerPage({ res }: RequestContext) {
    return this.renderer.page(res, "register", { title: "Регистрация", values: {}, error: "" });
  }

  loginPage({ res }: RequestContext) {
    return this.renderer.page(res, "login", { title: "Вход", values: {}, error: "" });
  }

  async logout({ req, res }: RequestContext) {
    await this.sessions.clear(res, req);
    this.renderer.redirect(res, "/login");
  }

  async register({ req, res }: RequestContext) {
    const body = await formData(req);
    const data = values(body);
    const fields = ["login", "password", "fullName", "phone", "email"];

    if (hasEmpty(body, fields)) {
      return this.registerPageError(res, data, "Заполните все поля.");
    }

    const login = body.get("login")!.trim();
    const loginExists = await this.queryBus.execute<UserLoginExistsQuery, boolean>(new UserLoginExistsQuery(login));

    if (loginExists) {
      return this.registerPageError(res, data, "Такой логин уже занят.");
    }

    const user = await this.commandBus.execute<RegisterUserCommand, User>(new RegisterUserCommand({
      login,
      password: body.get("password")!.trim(),
      fullName: body.get("fullName")!.trim(),
      phone: body.get("phone")!.trim(),
      email: body.get("email")!.trim(),
    }));

    await this.sessions.create(res, this.sessions.fromUser(user));
    this.renderer.redirect(res, "/requests");
  }

  async login({ req, res }: RequestContext) {
    const body = await formData(req);
    const data = values(body);
    const login = body.get("login")?.trim() ?? "";
    const password = body.get("password")?.trim() ?? "";

    if (login === "adminka" && password === "password") {
      await this.sessions.create(res, this.sessions.admin());
      this.renderer.redirect(res, "/admin");
      return;
    }

    const user = await this.queryBus.execute<FindUserByCredentialsQuery, User | undefined>(
      new FindUserByCredentialsQuery(login, password),
    );

    if (!user) {
      await this.renderer.page(res, "login", {
        title: "Вход",
        values: data,
        error: "Неверный логин или пароль.",
      }, 401);
      return;
    }

    await this.sessions.create(res, this.sessions.fromUser(user));
    this.renderer.redirect(res, "/requests");
  }

  private registerPageError(res: RequestContext["res"], data: Record<string, string>, error: string) {
    return this.renderer.page(res, "register", {
      title: "Регистрация",
      values: data,
      error,
    }, 422);
  }
}
