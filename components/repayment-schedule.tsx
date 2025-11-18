"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

const PRAYER_NAMES: Record<string, string> = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
  witr: "Witr",
};

interface ScheduleItem {
  id: string;
  prayer_type: string;
  scheduled_date: string;
  completed: boolean;
}

export default function RepaymentSchedule({ userId }: { userId: string }) {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dailyCapacity, setDailyCapacity] = useState("3");
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/schedule");
      if (!response.ok) throw new Error("Failed to load schedule");
      const data = await response.json();
      setSchedule(data.schedule || []);
    } catch (error) {
      console.error("Error loading schedule:", error);
      toast({
        title: "Error",
        description: "Failed to load schedule",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSchedule = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/schedule/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyCapacity: parseInt(dailyCapacity) || 3 }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate schedule");
      }

      toast({
        title: "Success",
        description: "Schedule generated successfully",
      });
      setIsDialogOpen(false);
      await loadSchedule();
      
      // Trigger debt recalculation
      await fetch("/api/prayer-debt");
    } catch (error) {
      console.error("Error generating schedule:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate schedule",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      const response = await fetch("/api/schedule", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed: !completed }),
      });

      if (!response.ok) throw new Error("Failed to update schedule");

      setSchedule((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, completed: !completed } : item
        )
      );

      toast({
        title: "Updated",
        description: completed ? "Marked as incomplete" : "Marked as completed",
      });

      // Recalculate debt after marking as complete
      await fetch("/api/prayer-debt");
    } catch (error) {
      console.error("Error updating schedule:", error);
      toast({
        title: "Error",
        description: "Failed to update schedule",
        variant: "destructive",
      });
    }
  };

  const groupedSchedule = schedule.reduce((acc, item) => {
    const date = item.scheduled_date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {} as Record<string, ScheduleItem[]>);

  const sortedDates = Object.keys(groupedSchedule).sort();

  const totalScheduled = schedule.length;
  const totalCompleted = schedule.filter((item) => item.completed).length;
  const progress = totalScheduled > 0 ? (totalCompleted / totalScheduled) * 100 : 0;

  return (
    <div className="space-y-4">
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Repayment Schedule</CardTitle>
              <CardDescription>
                Your personalized prayer repayment plan
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>Generate Schedule</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Generate New Schedule</DialogTitle>
                  <DialogDescription>
                    Create a new repayment schedule based on your current debt.
                    This will replace your existing schedule.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="capacity">Daily Capacity (prayers per day)</Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      max="10"
                      value={dailyCapacity}
                      onChange={(e) => setDailyCapacity(e.target.value)}
                      placeholder="3"
                    />
                    <p className="text-sm text-muted-foreground">
                      How many prayers can you repay per day?
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleGenerateSchedule}
                    disabled={isGenerating}
                  >
                    {isGenerating ? "Generating..." : "Generate"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading schedule...
            </div>
          ) : schedule.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <p className="text-muted-foreground">
                No schedule generated yet. Click "Generate Schedule" to create your repayment plan.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Progress Summary */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-semibold">
                    {totalCompleted} / {totalScheduled} completed
                  </span>
                </div>
                <div className="w-full bg-background rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round(progress)}% complete
                </p>
              </div>

              {/* Schedule Table */}
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Prayers</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedDates.map((date) => {
                      const items = groupedSchedule[date];
                      const allCompleted = items.every((item) => item.completed);
                      const prayers = items.flatMap((item) =>
                        item.prayer_type.split(",").map((p) => p.trim())
                      );

                      return (
                        <TableRow key={date}>
                          <TableCell className="font-medium">
                            {new Date(date).toLocaleDateString("en-US", {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {prayers.map((prayer, idx) => (
                                <Badge
                                  key={idx}
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {PRAYER_NAMES[prayer] || prayer}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Checkbox
                                checked={allCompleted}
                                onCheckedChange={async (checked) => {
                                  const newStatus = checked as boolean;
                                  // Update all items for this date
                                  for (const item of items) {
                                    if (item.completed !== newStatus) {
                                      await handleToggleComplete(item.id, item.completed);
                                    }
                                  }
                                }}
                              />
                              <span className="text-sm text-muted-foreground">
                                {allCompleted ? "Completed" : "Pending"}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
