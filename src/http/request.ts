import type { IncomingMessage } from "node:http";

export async function formData(req: IncomingMessage) {
  const chunks: Buffer[] = [];

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return new URLSearchParams(Buffer.concat(chunks).toString());
}

export function values(body: URLSearchParams) {
  return Object.fromEntries(body);
}

export function hasEmpty(body: URLSearchParams, fields: string[]) {
  return fields.some((field) => !body.get(field)?.trim());
}
