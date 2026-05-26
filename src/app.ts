import "dotenv/config";
import http from "node:http";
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
import { Router } from "./http/router.js";
import { FindUserByCredentialsQuery } from "./queries/find-user-by-credentials.query.js";
import { GetAllRequestsQuery } from "./queries/get-all-requests.query.js";
import { GetUserRequestsQuery } from "./queries/get-user-requests.query.js";
import { UserLoginExistsQuery } from "./queries/user-login-exists.query.js";
import { RequestRepository } from "./repositories/request.repository.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { UserRepository } from "./repositories/user.repository.js";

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

const router = new Router(renderer, sessions)
  .get("/", (ctx) => auth.home(ctx))
  .get("/register", (ctx) => auth.registerPage(ctx))
  .post("/register", (ctx) => auth.register(ctx))
  .get("/login", (ctx) => auth.loginPage(ctx))
  .post("/login", (ctx) => auth.login(ctx))
  .post("/logout", (ctx) => auth.logout(ctx))
  .get("/requests", Router.user((ctx) => requestController.index(ctx)))
  .get("/requests/new", Router.user((ctx) => requestController.newPage(ctx)))
  .post("/requests", Router.user((ctx) => requestController.create(ctx)))
  .get("/admin", Router.admin((ctx) => admin.index(ctx)))
  .post("/admin/status", Router.admin((ctx) => admin.updateStatus(ctx)));

http.createServer((req, res) => router.handle(req, res)).listen(port, () => {
  console.log(`server started at localhost:${port}`);
});
