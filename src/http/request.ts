import type { Request } from "express";

export async function formData(req: Request) {
  const entries = Object.entries(req.body ?? {}).map(([key, value]) => [
    key,
    Array.isArray(value) ? String(value[0] ?? "") : String(value ?? ""),
  ]);

  return new URLSearchParams(entries);
}

export function values(body: URLSearchParams) {
  return Object.fromEntries([...body].map(([key, value]) => [key, value.trim()]));
}

export function hasEmpty(body: URLSearchParams, fields: string[]) {
  return fields.some((field) => !body.get(field)?.trim());
}
