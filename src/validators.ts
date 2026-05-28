import { payments, services, statusLabels } from "./constants.js";
import type { RequestStatus } from "./types.js";

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; values: Record<string, string> };

const phonePattern = /^\+?[0-9\s\-()]{7,20}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const loginPattern = /^[a-zA-Z0-9_-]{3,30}$/;
const statusValues = Object.keys(statusLabels) as RequestStatus[];
const terminalStatuses: RequestStatus[] = ["done", "cancelled"];

function read(values: Record<string, string>, field: string) {
  return (values[field] ?? "").trim();
}

export function validateRegister(values: Record<string, string>) {
  const data = {
    login: read(values, "login"),
    password: read(values, "password"),
    fullName: read(values, "fullName"),
    phone: read(values, "phone"),
    email: read(values, "email").toLowerCase(),
  };

  if (Object.values(data).some((value) => !value)) {
    return invalid("Заполните все поля.", data);
  }

  if (!loginPattern.test(data.login) || data.login === "adminka") {
    return invalid("Логин должен содержать 3-30 латинских букв, цифр, дефисов или подчёркиваний.", data);
  }

  if (data.password.length < 6) {
    return invalid("Пароль должен быть не короче 6 символов.", data);
  }

  if (data.fullName.length < 3) {
    return invalid("Укажите полное имя.", data);
  }

  if (!phonePattern.test(data.phone)) {
    return invalid("Укажите корректный телефон.", data);
  }

  if (!emailPattern.test(data.email)) {
    return invalid("Укажите корректную электронную почту.", data);
  }

  return valid(data);
}

export function validateLogin(values: Record<string, string>) {
  const data = {
    login: read(values, "login"),
    password: read(values, "password"),
  };

  if (!data.login || !data.password) {
    return invalid("Введите логин и пароль.", data);
  }

  return valid(data);
}

export function validateRequest(values: Record<string, string>) {
  const data = {
    address: read(values, "address"),
    contact: read(values, "contact"),
    service: read(values, "service"),
    dateTime: read(values, "dateTime"),
    payment: read(values, "payment"),
  };

  if (Object.values(data).some((value) => !value)) {
    return invalid("Заполните все поля заявки.", data);
  }

  if (data.address.length < 8) {
    return invalid("Адрес должен быть достаточно подробным: город, улица, дом и квартира или офис.", data);
  }

  if (data.contact.length < 7) {
    return invalid("Укажите телефон, email или другой рабочий способ связи.", data);
  }

  if (!services.includes(data.service)) {
    return invalid("Выберите услугу из списка.", data);
  }

  if (!payments.includes(data.payment)) {
    return invalid("Выберите способ оплаты из списка.", data);
  }

  if (!isAvailableDateTime(data.dateTime)) {
    return invalid("Выберите дату и время со следующего дня и не дальше чем на месяц вперёд.", data);
  }

  return valid(data);
}

export function validateStatus(values: Record<string, string>) {
  const data = {
    id: read(values, "id"),
    status: read(values, "status") as RequestStatus,
    comment: read(values, "comment"),
  };

  if (!data.id) {
    return invalid("Не удалось определить заявку.", data);
  }

  if (!statusValues.includes(data.status)) {
    return invalid("Выберите корректный статус.", data);
  }

  if (!data.comment || data.comment.length < 5) {
    return invalid("Для изменения статуса обязательно укажите пояснение не короче 5 символов.", data);
  }

  if (data.status === "cancelled" && data.comment.length < 10) {
    return invalid("Для отмены заявки подробно укажите причину.", data);
  }

  return valid(data);
}

export function canChangeStatus(current: RequestStatus, next: RequestStatus) {
  if (terminalStatuses.includes(current)) {
    return { ok: false, error: "Финальный статус изменить нельзя." };
  }

  if (current === next) {
    return { ok: false, error: "Выберите новый статус." };
  }

  if (current === "new") {
    return { ok: ["in_work", "cancelled"].includes(next), error: "Новую заявку можно взять в работу или отменить." };
  }

  if (current === "in_work") {
    return { ok: ["done", "cancelled"].includes(next), error: "Заявку в работе можно выполнить или отменить." };
  }

  return { ok: false, error: "Недоступное изменение статуса." };
}

function isAvailableDateTime(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(09:00|11:00|13:00|15:00|17:00|19:00)$/.exec(value);
  if (!match) return false;

  const selected = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00+03:00`);
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const dateParts = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const moscowToday = new Date(Number(dateParts.year), Number(dateParts.month) - 1, Number(dateParts.day));
  const min = new Date(moscowToday);
  min.setDate(min.getDate() + 1);
  const max = new Date(min);
  max.setDate(max.getDate() + 30);

  return selected >= min && selected <= max;
}

function valid<T>(data: T): ValidationResult<T> {
  return { ok: true, data };
}

function invalid<T extends Record<string, string>>(error: string, values: T): ValidationResult<T> {
  return { ok: false, error, values };
}
