import { randomUUID } from "node:crypto";
import type pg from "pg";
import type { CleaningRequest, CurrentUser, RequestStatus } from "../types.js";

type RequestInput = Pick<CleaningRequest, "address" | "contact" | "service" | "dateTime" | "payment">;

type RequestRow = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  email: string;
  address: string;
  contact: string;
  service: string;
  date_time: string;
  payment: string;
  status: RequestStatus;
  cancel_reason: string;
  status_comment: string;
  created_at: Date;
};

export class RequestRepository {
  constructor(private readonly db: pg.Pool) {}

  async all() {
    const result = await this.db.query<RequestRow>(`
      select *
      from cleaning_requests
      order by created_at desc
    `);

    return result.rows.map((row) => this.toRequest(row));
  }

  async forUser(userId: string) {
    const result = await this.db.query<RequestRow>(`
      select *
      from cleaning_requests
      where user_id = $1
      order by created_at desc
    `, [userId]);

    return result.rows.map((row) => this.toRequest(row));
  }

  async findById(id: string) {
    const result = await this.db.query<RequestRow>(`
      select *
      from cleaning_requests
      where id = $1
      limit 1
    `, [id]);

    const row = result.rows[0];
    return row ? this.toRequest(row) : undefined;
  }

  async create(user: CurrentUser, data: RequestInput) {
    const result = await this.db.query<RequestRow>(`
      insert into cleaning_requests (
        id,
        user_id,
        full_name,
        phone,
        email,
        address,
        contact,
        service,
        date_time,
        payment,
        status,
        cancel_reason,
        status_comment
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new', '', '')
      returning *
    `, [
      randomUUID(),
      user.id,
      user.fullName,
      user.phone,
      user.email,
      data.address,
      data.contact,
      data.service,
      data.dateTime,
      data.payment,
    ]);

    return this.toRequest(result.rows[0]!);
  }

  async updateStatus(id: string, status: RequestStatus, comment: string) {
    const result = await this.db.query<RequestRow>(`
      update cleaning_requests
      set status = $2,
          cancel_reason = case when $2 = 'cancelled' then $3 else '' end,
          status_comment = $3
      where id = $1
      returning *
    `, [id, status, comment]);

    const row = result.rows[0];
    return row ? this.toRequest(row) : undefined;
  }

  private toRequest(row: RequestRow): CleaningRequest {
    return {
      id: row.id,
      userId: row.user_id,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
      address: row.address,
      contact: row.contact,
      service: row.service,
      dateTime: row.date_time,
      payment: row.payment,
      status: row.status,
      cancelReason: row.cancel_reason,
      statusComment: row.status_comment,
      createdAt: row.created_at.toLocaleString("ru-RU"),
    };
  }
}
