import { createClient } from "@/lib/supabase/server";
import { generateRepaymentSchedule } from "@/lib/prayer-calculator";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { dailyCapacity = 3 } = await request.json();

    // Get current debt
    const { data: debt, error: debtError } = await supabase
      .from("prayer_debt")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (debtError) throw debtError;

    // Delete existing schedule before creating new one
    const { error: deleteError } = await supabase
      .from("repayment_schedule")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) throw deleteError;

    // Generate schedule
    const schedule = generateRepaymentSchedule(
      {
        fajr: debt.fajr_debt,
        dhuhr: debt.dhuhr_debt,
        asr: debt.asr_debt,
        maghrib: debt.maghrib_debt,
        isha: debt.isha_debt,
        witr: debt.witr_debt,
        total: debt.total_debt,
      },
      new Date(),
      dailyCapacity
    );

    // Save schedule to database
    const scheduleData = schedule.map((item) => ({
      user_id: user.id,
      prayer_type: item.prayers.join(","),
      scheduled_date: item.date.toISOString().split("T")[0],
    }));

    const { error: insertError } = await supabase
      .from("repayment_schedule")
      .insert(scheduleData);

    if (insertError) throw insertError;

    return NextResponse.json({ schedule });
  } catch (error) {
    console.error("Error generating schedule:", error);
    return NextResponse.json(
      { error: "Failed to generate schedule" },
      { status: 500 }
    );
  }
}
