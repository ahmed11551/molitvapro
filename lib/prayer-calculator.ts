// Prayer debt calculation logic

import { isBetween, getDaysBetween } from "./islamic-calendar";

export interface PrayerDebt {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  witr: number;
  total: number;
}

export interface ExclusionPeriod {
  type: 'haid' | 'nifas' | 'safar';
  startDate: Date;
  endDate: Date;
}

export interface PrayerRecord {
  date: Date;
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  witr: boolean;
}

export function calculatePrayerDebt(
  prayerRecords: PrayerRecord[],
  bulughDate: Date,
  exclusions: ExclusionPeriod[],
  currentDate: Date
): PrayerDebt {
  let debt: PrayerDebt = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
    witr: 0,
    total: 0,
  };

  // Get all dates from bulugh to current
  const startDate = new Date(bulughDate);
  const endDate = new Date(currentDate);

  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const currentDateStr = d.toISOString().split('T')[0];
    const record = prayerRecords.find(
      (r) => r.date.toISOString().split('T')[0] === currentDateStr
    );

    // Check if date falls within exclusion period
    const isExcluded = exclusions.some((ex) =>
      isBetween(d, ex.startDate, ex.endDate)
    );

    if (!isExcluded) {
      if (!record || !record.fajr) debt.fajr++;
      if (!record || !record.dhuhr) debt.dhuhr++;
      if (!record || !record.asr) debt.asr++;
      if (!record || !record.maghrib) debt.maghrib++;
      if (!record || !record.isha) debt.isha++;
      if (!record || !record.witr) debt.witr++;
    }
  }

  debt.total = debt.fajr + debt.dhuhr + debt.asr + debt.maghrib + debt.isha + debt.witr;
  return debt;
}

export function generateRepaymentSchedule(
  debt: PrayerDebt,
  startDate: Date,
  dailyCapacity: number = 3
): Array<{ date: Date; prayers: string[] }> {
  const schedule: Array<{ date: Date; prayers: string[] }> = [];
  const prayers = [];

  for (let i = 0; i < debt.fajr; i++) prayers.push('fajr');
  for (let i = 0; i < debt.dhuhr; i++) prayers.push('dhuhr');
  for (let i = 0; i < debt.asr; i++) prayers.push('asr');
  for (let i = 0; i < debt.maghrib; i++) prayers.push('maghrib');
  for (let i = 0; i < debt.isha; i++) prayers.push('isha');
  for (let i = 0; i < debt.witr; i++) prayers.push('witr');

  let currentDate = new Date(startDate);
  let prayerIndex = 0;

  while (prayerIndex < prayers.length) {
    const dailyPrayers = prayers.slice(
      prayerIndex,
      Math.min(prayerIndex + dailyCapacity, prayers.length)
    );
    schedule.push({
      date: new Date(currentDate),
      prayers: dailyPrayers,
    });
    prayerIndex += dailyCapacity;
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return schedule;
}
