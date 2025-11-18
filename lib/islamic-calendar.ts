// Islamic calendar conversion and prayer calculation utilities

export interface IslamicDate {
  year: number;
  month: number;
  day: number;
}

export function gregorianToIslamic(date: Date): IslamicDate {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const jd = Math.floor(
    367 * year - Math.floor(7 * (year + Math.floor((month + 9) / 12)) / 4) -
      Math.floor(3 * (Math.floor((year + (month - 9) / 7) / 100) + 1) / 4) +
      Math.floor(275 * month / 9) +
      day +
      1721028.5
  );

  const l = jd - 1948440 + 0.5;
  const n = Math.floor(l / 10631);
  const j = l % 10631;
  const k = Math.floor(j / 354);
  const islamicDay =
    Math.floor(((j % 354) * 11 + 3) / 325) + 1;

  const islamicMonth =
    Math.floor((j % 354 - (islamicDay - 1) * 354 / 11) / 30.44) + 1;
  const islamicYear = n * 30 + k + 1;

  return {
    year: islamicYear,
    month: Math.min(islamicMonth, 12),
    day: islamicDay,
  };
}

export function calculateBulughDate(birthDate: Date, bulughAge: number): Date {
  const bulughDate = new Date(birthDate);
  bulughDate.setFullYear(bulughDate.getFullYear() + bulughAge);
  return bulughDate;
}

export function isBefore(date1: Date, date2: Date): boolean {
  return date1.getTime() < date2.getTime();
}

export function isAfter(date1: Date, date2: Date): boolean {
  return date1.getTime() > date2.getTime();
}

export function isBetween(
  date: Date,
  startDate: Date,
  endDate: Date
): boolean {
  return date.getTime() >= startDate.getTime() && date.getTime() <= endDate.getTime();
}

export function getDaysBetween(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.floor((date2.getTime() - date1.getTime()) / oneDay);
}
