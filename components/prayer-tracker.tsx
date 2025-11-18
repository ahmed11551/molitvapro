"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon, TrendingUp, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha", "witr"];

const PRAYER_NAMES: Record<string, string> = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
  witr: "Witr",
};

interface PrayerRecord {
  prayer_date: string;
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  witr: boolean;
}

export default function PrayerTracker({ userId }: { userId: string }) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [prayers, setPrayers] = useState<Record<string, boolean>>({
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
    witr: false,
  });
  const [prayerHistory, setPrayerHistory] = useState<PrayerRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [calendarDates, setCalendarDates] = useState<Set<string>>(new Set());
  const supabase = createClient();
  const { toast } = useToast();

  const dateString = format(selectedDate, "yyyy-MM-dd");

  useEffect(() => {
    loadPrayers();
  }, [dateString]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadPrayers = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from("prayer_tracker")
        .select("*")
        .eq("user_id", userId)
        .eq("prayer_date", dateString)
        .single();

      if (data) {
        setPrayers({
          fajr: data.fajr || false,
          dhuhr: data.dhuhr || false,
          asr: data.asr || false,
          maghrib: data.maghrib || false,
          isha: data.isha || false,
          witr: data.witr || false,
        });
      } else {
        setPrayers({
          fajr: false,
          dhuhr: false,
          asr: false,
          maghrib: false,
          isha: false,
          witr: false,
        });
      }
    } catch (error) {
      console.error("Error loading prayers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from("prayer_tracker")
        .select("*")
        .eq("user_id", userId)
        .gte("prayer_date", format(thirtyDaysAgo, "yyyy-MM-dd"))
        .order("prayer_date", { ascending: false });

      if (error) throw error;

      setPrayerHistory(data || []);

      // Update calendar dates with completed days
      const completedDates = new Set<string>();
      (data || []).forEach((record) => {
        const allPrayers = [
          record.fajr,
          record.dhuhr,
          record.asr,
          record.maghrib,
          record.isha,
          record.witr,
        ];
        const completedCount = allPrayers.filter(Boolean).length;
        if (completedCount >= 5) {
          // At least 5 prayers completed
          completedDates.add(record.prayer_date);
        }
      });
      setCalendarDates(completedDates);
    } catch (error) {
      console.error("Error loading history:", error);
      toast({
        title: "Error",
        description: "Failed to load prayer history",
        variant: "destructive",
      });
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handlePrayerChange = async (prayer: string, checked: boolean) => {
    const newPrayers = { ...prayers, [prayer]: checked };
    setPrayers(newPrayers);

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("prayer_tracker")
        .upsert(
          {
            user_id: userId,
            prayer_date: dateString,
            ...newPrayers,
          },
          { onConflict: "user_id,prayer_date" }
        );

      if (error) throw error;

      // Reload history to update calendar
      await loadHistory();
      
      // Trigger debt recalculation
      await fetch("/api/prayer-debt");
    } catch (error) {
      console.error("Error saving prayer:", error);
      toast({
        title: "Error",
        description: "Failed to save prayer",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPrayerStats = () => {
    const stats: Record<string, { total: number; completed: number }> = {};
    PRAYERS.forEach((prayer) => {
      stats[prayer] = { total: 0, completed: 0 };
    });

    prayerHistory.forEach((record) => {
      PRAYERS.forEach((prayer) => {
        stats[prayer].total++;
        if (record[prayer as keyof PrayerRecord] as boolean) {
          stats[prayer].completed++;
        }
      });
    });

    return stats;
  };

  const stats = getPrayerStats();
  const overallCompletion = prayerHistory.length > 0
    ? (prayerHistory.reduce((acc, record) => {
        const completed = [
          record.fajr,
          record.dhuhr,
          record.asr,
          record.maghrib,
          record.isha,
          record.witr,
        ].filter(Boolean).length;
        return acc + completed;
      }, 0) / (prayerHistory.length * 6)) * 100
    : 0;

  const calendarModifiers = {
    completed: (date: Date) => {
      const dateStr = format(date, "yyyy-MM-dd");
      return calendarDates.has(dateStr);
    },
  };

  const calendarModifiersClassNames = {
    completed: "bg-primary/20 border-primary border-2",
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="track" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="track">Track</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="track">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Prayer Tracker</CardTitle>
              <CardDescription>Mark prayers you have completed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Select Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(selectedDate, "PPP")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setSelectedDate(date)}
                      modifiers={calendarModifiers}
                      modifiersClassNames={calendarModifiersClassNames}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {PRAYERS.map((prayer) => (
                  <div
                    key={prayer}
                    className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <Checkbox
                      id={prayer}
                      checked={prayers[prayer]}
                      onCheckedChange={(checked) =>
                        handlePrayerChange(prayer, checked as boolean)
                      }
                      disabled={isLoading}
                    />
                    <Label
                      htmlFor={prayer}
                      className="capitalize cursor-pointer font-medium flex-1"
                    >
                      {PRAYER_NAMES[prayer]}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Prayer Calendar</CardTitle>
              <CardDescription>
                View your prayer completion history. Days with at least 5 prayers completed are highlighted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  modifiers={calendarModifiers}
                  modifiersClassNames={calendarModifiersClassNames}
                  className="rounded-md border"
                />
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border-2 border-primary bg-primary/20" />
                  <span>5+ prayers completed</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Overall Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Completion Rate</span>
                    <span className="font-semibold">{Math.round(overallCompletion)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${overallCompletion}%` }}
                    />
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">
                    Total days tracked: {prayerHistory.length}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Prayer Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {PRAYERS.map((prayer) => {
                  const prayerStat = stats[prayer];
                  const percentage =
                    prayerStat.total > 0
                      ? (prayerStat.completed / prayerStat.total) * 100
                      : 0;
                  return (
                    <div key={prayer} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{PRAYER_NAMES[prayer]}</span>
                        <span className="text-muted-foreground">
                          {prayerStat.completed}/{prayerStat.total}
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div
                          className="bg-primary h-1.5 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {prayerHistory.length > 0 && (
            <Card className="border-border mt-4">
              <CardHeader>
                <CardTitle>Recent History</CardTitle>
                <CardDescription>Last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {prayerHistory.slice(0, 10).map((record) => {
                    const completed = [
                      record.fajr,
                      record.dhuhr,
                      record.asr,
                      record.maghrib,
                      record.isha,
                      record.witr,
                    ].filter(Boolean).length;
                    return (
                      <div
                        key={record.prayer_date}
                        className="flex items-center justify-between p-3 rounded-lg border border-border"
                      >
                        <div>
                          <p className="font-medium">
                            {format(new Date(record.prayer_date), "PPP")}
                          </p>
                          <div className="flex gap-1 mt-1">
                            {PRAYERS.map((prayer) => (
                              <Badge
                                key={prayer}
                                variant={
                                  record[prayer as keyof PrayerRecord]
                                    ? "default"
                                    : "outline"
                                }
                                className="text-xs"
                              >
                                {PRAYER_NAMES[prayer][0]}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">{completed}/6</p>
                          <p className="text-xs text-muted-foreground">completed</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
