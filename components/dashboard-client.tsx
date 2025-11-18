"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PrayerTracker from "./prayer-tracker";
import PrayerDebtDisplay from "./prayer-debt-display";
import RepaymentSchedule from "./repayment-schedule";
import ExclusionsManager from "./exclusions-manager";
import ProfileSettings from "./profile-settings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw } from "lucide-react";

export default function DashboardClient({
  user,
  profile,
  prayerDebt: initialPrayerDebt,
}: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [prayerDebt, setPrayerDebt] = useState(initialPrayerDebt);
  const supabase = createClient();
  const { toast } = useToast();

  const handleLogout = async () => {
    setIsLoading(true);
    await supabase.auth.signOut();
    window.location.href = "/auth/login";
  };

  const handleRecalculateDebt = async () => {
    setIsRecalculating(true);
    try {
      const response = await fetch("/api/prayer-debt");
      if (!response.ok) throw new Error("Failed to recalculate debt");
      
      const data = await response.json();
      setPrayerDebt({
        fajr_debt: data.debt.fajr,
        dhuhr_debt: data.debt.dhuhr,
        asr_debt: data.debt.asr,
        maghrib_debt: data.debt.maghrib,
        isha_debt: data.debt.isha,
        witr_debt: data.debt.witr,
        total_debt: data.debt.total,
      });

      toast({
        title: "Success",
        description: "Prayer debt recalculated successfully",
      });
    } catch (error) {
      console.error("Error recalculating debt:", error);
      toast({
        title: "Error",
        description: "Failed to recalculate debt",
        variant: "destructive",
      });
    } finally {
      setIsRecalculating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Qaза Namaz</h1>
            <p className="text-muted text-sm mt-1">
              Welcome, {user?.email}
            </p>
          </div>
          <Button
            onClick={handleLogout}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading ? "Logging out..." : "Logout"}
          </Button>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tracker">Tracker</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-muted-foreground">Prayer Debt</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRecalculateDebt}
                    disabled={isRecalculating}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isRecalculating ? 'animate-spin' : ''}`} />
                    {isRecalculating ? "Calculating..." : "Recalculate"}
                  </Button>
                </div>
                <PrayerDebtDisplay debt={prayerDebt} />
              </div>
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <span className="font-semibold">Gender:</span> {profile?.gender}
                  </div>
                  <div>
                    <span className="font-semibold">Bulugh Age:</span> {profile?.bulugh_age}
                  </div>
                  <div>
                    <span className="font-semibold">Birth Date:</span> {profile?.birth_date}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tracker">
            <PrayerTracker userId={user?.id} />
          </TabsContent>

          <TabsContent value="schedule">
            <RepaymentSchedule userId={user?.id} />
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <ProfileSettings
              userId={user?.id}
              profile={profile}
              onUpdate={async () => {
                // Reload page to get updated profile
                window.location.reload();
              }}
            />
            <ExclusionsManager userId={user?.id} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
