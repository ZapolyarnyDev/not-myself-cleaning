import { randomUUID } from "node:crypto";
import type pg from "pg";
import type { User } from "../types.js";

type UserRow = {
  id: string;
  login: string;
  password: string;
  full_name: string;
  phone: string;
  email: string;
};

export class UserRepository {
  constructor(private readonly db: pg.Pool) {}

  async create(data: Omit<User, "id">) {
    const result = await this.db.query<UserRow>(`
      insert into users (id, login, password, full_name, phone, email)
      values ($1, $2, $3, $4, $5, $6)
      returning id, login, password, full_name, phone, email
    `, [
      randomUUID(),
      data.login,
      data.password,
      data.fullName,
      data.phone,
      data.email,
    ]);

    return this.toUser(result.rows[0]!);
  }

  async existsLogin(login: string) {
    if (login === "adminka") return true;

    const result = await this.db.query<{ exists: boolean }>(
      "select exists(select 1 from users where login = $1)",
      [login],
    );

    return result.rows[0]?.exists ?? false;
  }

  async findByCredentials(login: string, password: string) {
    const result = await this.db.query<UserRow>(`
      select id, login, password, full_name, phone, email
      from users
      where login = $1 and password = $2
      limit 1
    `, [login, password]);

    const row = result.rows[0];
    return row ? this.toUser(row) : undefined;
  }

  private toUser(row: UserRow): User {
    return {
      id: row.id,
      login: row.login,
      password: row.password,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
    };
  }
}
