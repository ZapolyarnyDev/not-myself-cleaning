import "dotenv/config";
import http from "node:http";
import { AdminController } from "./controllers/admin.controller.js";
import { AuthController } from "./controllers/auth.controller.js";
import { RequestController } from "./controllers/request.controller.js";
import { Renderer } from "./http/renderer.js";
import { Router } from "./http/router.js";
import { RequestRepository } from "./repositories/request.repository.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { UserRepository } from "./repositories/user.repository.js";

const port = Number(process.env.PORT ?? 3000);

const renderer = new Renderer();
const users = new UserRepository();
const requests = new RequestRepository();
const sessions = new SessionRepository();

const auth = new AuthController(renderer, users, sessions);
const requestController = new RequestController(renderer, requests);
const admin = new AdminController(renderer, requests);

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
