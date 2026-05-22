import type { RequestStatus } from "./types.js";

export const services = [
  "Общий клининг",
  "Генеральная уборка",
  "Послестроительная уборка",
  "Химчистка ковров и мебели",
];

export const payments = ["Наличные", "Банковская карта"];

export const statusLabels: Record<RequestStatus, string> = {
  new: "Новая заявка",
  in_work: "В работе",
  done: "Выполнено",
  cancelled: "Отменено",
};
