"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PRAYER_NAMES = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
  witr: "Witr",
};

export default function PrayerDebtDisplay({ debt }: { debt: any }) {
  if (!debt) {
    return (
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Prayer Debt</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted">No debt data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border bg-gradient-to-br from-primary/5 to-accent/5 border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="text-primary">Total Debt: {debt.total_debt || 0}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(PRAYER_NAMES).map(([key, name]) => (
            <div key={key} className="bg-white rounded-lg p-3 border border-border">
              <div className="text-sm text-muted">{name}</div>
              <div className="text-2xl font-bold text-primary">
                {debt[`${key}_debt`] || 0}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
