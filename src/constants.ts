import type { RequestStatus } from "./types.js";

export const services = [
  "Поддерживающая уборка",
  "Генеральная уборка",
  "Уборка после ремонта",
  "Химчистка ковров и мебели",
];

export const payments = ["Наличные", "Банковская карта"];

export const statusLabels: Record<RequestStatus, string> = {
  new: "Новая заявка",
  in_work: "В работе",
  done: "Выполнено",
  cancelled: "Отменено",
};
