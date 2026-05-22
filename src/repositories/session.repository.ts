import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { CurrentUser, User } from "../types.js";

export class SessionRepository {
  private readonly sessions = new Map<string, CurrentUser>();

  create(res: ServerResponse, user: CurrentUser) {
    const token = randomUUID();
    this.sessions.set(token, user);
    res.setHeader("Set-Cookie", `session=${token}; HttpOnly; Path=/; SameSite=Lax`);
  }

  clear(res: ServerResponse) {
    res.setHeader("Set-Cookie", "session=; HttpOnly; Path=/; Max-Age=0");
  }

  current(req: IncomingMessage) {
    const token = (req.headers.cookie ?? "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("session="))
      ?.replace("session=", "");

    return token ? this.sessions.get(token) : undefined;
  }

  fromUser(user: User): CurrentUser {
    const { id, login, fullName, phone, email } = user;
    return { id, login, fullName, phone, email, isAdmin: false };
  }

  admin(): CurrentUser {
    return {
      id: "admin",
      login: "adminka",
      fullName: "Администратор",
      phone: "",
      email: "",
      isAdmin: true,
    };
  }
}
