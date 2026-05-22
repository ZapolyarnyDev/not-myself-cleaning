import type { Renderer } from "../http/renderer.js";
import { formData, hasEmpty, values } from "../http/request.js";
import type { SessionRepository } from "../repositories/session.repository.js";
import type { UserRepository } from "../repositories/user.repository.js";
import type { RequestContext } from "../types.js";

export class AuthController {
  constructor(
    private readonly renderer: Renderer,
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
  ) {}

  home({ req, res }: RequestContext) {
    this.renderer.redirect(res, this.sessions.current(req) ? "/requests" : "/login");
  }

  registerPage({ res }: RequestContext) {
    return this.renderer.page(res, "register", { title: "Регистрация", values: {}, error: "" });
  }

  loginPage({ res }: RequestContext) {
    return this.renderer.page(res, "login", { title: "Вход", values: {}, error: "" });
  }

  logout({ res }: RequestContext) {
    this.sessions.clear(res);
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
    if (this.users.existsLogin(login)) {
      return this.registerPageError(res, data, "Такой логин уже занят.");
    }

    const user = this.users.create({
      login,
      password: body.get("password")!.trim(),
      fullName: body.get("fullName")!.trim(),
      phone: body.get("phone")!.trim(),
      email: body.get("email")!.trim(),
    });

    this.sessions.create(res, this.sessions.fromUser(user));
    this.renderer.redirect(res, "/requests");
  }

  async login({ req, res }: RequestContext) {
    const body = await formData(req);
    const data = values(body);
    const login = body.get("login")?.trim() ?? "";
    const password = body.get("password")?.trim() ?? "";

    if (login === "adminka" && password === "password") {
      this.sessions.create(res, this.sessions.admin());
      this.renderer.redirect(res, "/admin");
      return;
    }

    const user = this.users.findByCredentials(login, password);
    if (!user) {
      await this.renderer.page(res, "login", {
        title: "Вход",
        values: data,
        error: "Неверный логин или пароль.",
      }, 401);
      return;
    }

    this.sessions.create(res, this.sessions.fromUser(user));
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
