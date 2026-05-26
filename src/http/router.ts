import type { IncomingMessage, ServerResponse } from "node:http";
import type { AuthContext, Handler, RequestContext } from "../types.js";
import type { Renderer } from "./renderer.js";
import type { SessionRepository } from "../repositories/session.repository.js";

export class Router {
  private readonly routes = new Map<string, Handler>();

  constructor(
    private readonly renderer: Renderer,
    private readonly sessions: SessionRepository,
  ) {}

  get(path: string, handler: Handler) {
    return this.add("GET", path, handler);
  }

  post(path: string, handler: Handler) {
    return this.add("POST", path, handler);
  }

  async handle(req: IncomingMessage, res: ServerResponse) {
    try {
      const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

      if (url.pathname.startsWith("/public/")) {
        await this.renderer.static(res, url.pathname);
        return;
      }

      const handler = this.routes.get(`${req.method} ${url.pathname}`);
      if (!handler) {
        await this.renderer.page(res, "not-found", { title: "Страница не найдена" }, 404);
        return;
      }

      await handler({ req, res, url, currentUser: await this.sessions.current(req) });
    } catch (error) {
      console.error(error);
      await this.renderer.page(res, "error", { title: "Ошибка сервера" }, 500);
    }
  }

  static user(handler: Handler<AuthContext>): Handler {
    return async (ctx) => {
      if (!ctx.currentUser) {
        ctx.res.writeHead(302, { Location: "/login" });
        ctx.res.end();
        return;
      }

      await handler(ctx as AuthContext);
    };
  }

  static admin(handler: Handler<AuthContext>): Handler {
    return Router.user(async (ctx) => {
      if (!ctx.currentUser.isAdmin) {
        ctx.res.writeHead(302, { Location: "/requests" });
        ctx.res.end();
        return;
      }

      await handler(ctx);
    });
  }

  private add(method: string, path: string, handler: Handler) {
    this.routes.set(`${method} ${path}`, handler);
    return this;
  }
}
