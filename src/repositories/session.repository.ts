import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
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

  async create(res: Response, user: CurrentUser) {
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

    res.cookie("session", token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7,
      sameSite: "lax",
    });
  }

  async clear(res: Response, req?: Request) {
    const token = req ? this.token(req) : undefined;

    if (token) {
      await this.db.query("delete from sessions where token = $1", [token]);
    }

    res.clearCookie("session", { httpOnly: true, sameSite: "lax" });
  }

  async current(req: Request) {
    await this.deleteExpired();

    const token = this.token(req);
    if (!token) return undefined;

    const result = await this.db.query<SessionRow>(`
      select user_id, login, full_name, phone, email, is_admin
      from sessions
      where token = $1
        and created_at >= now() - interval '7 days'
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

  private async deleteExpired() {
    await this.db.query("delete from sessions where created_at < now() - interval '7 days'");
  }

  private token(req: Request) {
    return (req.headers.cookie ?? "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("session="))
      ?.replace("session=", "");
  }
}
