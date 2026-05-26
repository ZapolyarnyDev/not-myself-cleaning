import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type pg from "pg";
import type { CurrentUser, User } from "../types.js";

type SessionRow = {
  user_id: string;
  login: string;
  full_name: string;
  phone: string;
  email: string;
  is_admin: boolean;
};

export class SessionRepository {
  constructor(private readonly db: pg.Pool) {}

  async create(res: ServerResponse, user: CurrentUser) {
    const token = randomUUID();

    await this.db.query(`
      insert into sessions (token, user_id, login, full_name, phone, email, is_admin)
      values ($1, $2, $3, $4, $5, $6, $7)
    `, [
      token,
      user.id,
      user.login,
      user.fullName,
      user.phone,
      user.email,
      user.isAdmin,
    ]);

    res.setHeader("Set-Cookie", `session=${token}; HttpOnly; Path=/; SameSite=Lax`);
  }

  async clear(res: ServerResponse, req?: IncomingMessage) {
    const token = req ? this.token(req) : undefined;

    if (token) {
      await this.db.query("delete from sessions where token = $1", [token]);
    }

    res.setHeader("Set-Cookie", "session=; HttpOnly; Path=/; Max-Age=0");
  }

  async current(req: IncomingMessage) {
    const token = this.token(req);
    if (!token) return undefined;

    const result = await this.db.query<SessionRow>(`
      select user_id, login, full_name, phone, email, is_admin
      from sessions
      where token = $1
      limit 1
    `, [token]);

    const row = result.rows[0];
    if (!row) return undefined;

    return {
      id: row.user_id,
      login: row.login,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
      isAdmin: row.is_admin,
    };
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

  private token(req: IncomingMessage) {
    return (req.headers.cookie ?? "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("session="))
      ?.replace("session=", "");
  }
}
