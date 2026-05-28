import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CreateCleaningRequestCommand } from "./commands/create-cleaning-request.command.js";
import { RegisterUserCommand } from "./commands/register-user.command.js";
import { UpdateRequestStatusCommand } from "./commands/update-request-status.command.js";
import { AdminController } from "./controllers/admin.controller.js";
import { AuthController } from "./controllers/auth.controller.js";
import { RequestController } from "./controllers/request.controller.js";
import { CommandBus } from "./core/command-bus.js";
import { QueryBus } from "./core/query-bus.js";
import { ServiceLocator } from "./core/service-locator.js";
import { services } from "./core/tokens.js";
import { migrate } from "./db/migrate.js";
import { pool } from "./db/pool.js";
import { CreateCleaningRequestHandler } from "./handlers/create-cleaning-request.handler.js";
import { FindUserByCredentialsHandler } from "./handlers/find-user-by-credentials.handler.js";
import { GetAllRequestsHandler } from "./handlers/get-all-requests.handler.js";
import { GetUserRequestsHandler } from "./handlers/get-user-requests.handler.js";
import { RegisterUserHandler } from "./handlers/register-user.handler.js";
import { UpdateRequestStatusHandler } from "./handlers/update-request-status.handler.js";
import { UserLoginExistsHandler } from "./handlers/user-login-exists.handler.js";
import { Renderer } from "./http/renderer.js";
import { FindUserByCredentialsQuery } from "./queries/find-user-by-credentials.query.js";
import { GetAllRequestsQuery } from "./queries/get-all-requests.query.js";
import { GetUserRequestsQuery } from "./queries/get-user-requests.query.js";
import { UserLoginExistsQuery } from "./queries/user-login-exists.query.js";
import { RequestRepository } from "./repositories/request.repository.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { UserRepository } from "./repositories/user.repository.js";
import type { AuthContext, Handler } from "./types.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT ?? 3000);

await migrate(pool);

const locator = new ServiceLocator()
  .register(services.renderer, new Renderer())
  .register(services.users, new UserRepository(pool))
  .register(services.requests, new RequestRepository(pool))
  .register(services.sessions, new SessionRepository(pool))
  .register(services.commandBus, new CommandBus())
  .register(services.queryBus, new QueryBus());

const renderer = locator.get<Renderer>(services.renderer);
const users = locator.get<UserRepository>(services.users);
const requests = locator.get<RequestRepository>(services.requests);
const sessions = locator.get<SessionRepository>(services.sessions);
const commandBus = locator.get<CommandBus>(services.commandBus);
const queryBus = locator.get<QueryBus>(services.queryBus);

commandBus
  .register(CreateCleaningRequestCommand, new CreateCleaningRequestHandler(requests))
  .register(RegisterUserCommand, new RegisterUserHandler(users))
  .register(UpdateRequestStatusCommand, new UpdateRequestStatusHandler(requests));

queryBus
  .register(FindUserByCredentialsQuery, new FindUserByCredentialsHandler(users))
  .register(GetAllRequestsQuery, new GetAllRequestsHandler(requests))
  .register(GetUserRequestsQuery, new GetUserRequestsHandler(requests))
  .register(UserLoginExistsQuery, new UserLoginExistsHandler(users));

const auth = new AuthController(renderer, commandBus, queryBus, sessions);
const requestController = new RequestController(renderer, commandBus, queryBus);
const admin = new AdminController(renderer, commandBus, queryBus);
const app = express();

app.use(express.urlencoded({ extended: false }));
app.use("/public", express.static(path.join(rootDir, "src", "public")));

app.use(async (req, _res, next) => {
  req.currentUser = await sessions.current(req);
  next();
});

app.get("/", wrap((ctx) => auth.home(ctx)));
app.get("/register", wrap((ctx) => auth.registerPage(ctx)));
app.post("/register", wrap((ctx) => auth.register(ctx)));
app.get("/login", wrap((ctx) => auth.loginPage(ctx)));
app.post("/login", wrap((ctx) => auth.login(ctx)));
app.post("/logout", wrap((ctx) => auth.logout(ctx)));
app.get("/requests", userOnly((ctx) => requestController.index(ctx)));
app.get("/requests/new", userOnly((ctx) => requestController.newPage(ctx)));
app.post("/requests", userOnly((ctx) => requestController.create(ctx)));
app.get("/admin", adminOnly((ctx) => admin.index(ctx)));
app.post("/admin/status", adminOnly((ctx) => admin.updateStatus(ctx)));

app.use(wrap((ctx) => renderer.page(ctx.res, "not-found", {
  title: "Страница не найдена",
  currentUser: ctx.currentUser,
}, 404)));

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  void renderer.page(res, "error", { title: "Ошибка сервера" }, 500);
});

app.listen(port, () => {
  console.log(`server started at http://localhost:${port}`);
});

function wrap(handler: Handler): express.RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler({ req, res, currentUser: req.currentUser })).catch(next);
  };
}

function userOnly(handler: Handler<AuthContext>): express.RequestHandler {
  return wrap(async (ctx) => {
    if (!ctx.currentUser) {
      ctx.res.redirect("/login");
      return;
    }

    await handler(ctx as AuthContext);
  });
}

function adminOnly(handler: Handler<AuthContext>): express.RequestHandler {
  return userOnly(async (ctx) => {
    if (!ctx.currentUser.isAdmin) {
      ctx.res.redirect("/requests");
      return;
    }

    await handler(ctx);
  });
}
