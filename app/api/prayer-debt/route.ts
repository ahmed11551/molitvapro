import { createClient } from "@/lib/supabase/server";
import { calculatePrayerDebt } from "@/lib/prayer-calculator";
import { calculateBulughDate } from "@/lib/islamic-calendar";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError) throw profileError;

    // Get prayer records
    const { data: prayerRecords, error: recordsError } = await supabase
      .from("prayer_tracker")
      .select("*")
      .eq("user_id", user.id);

    if (recordsError) throw recordsError;

    // Get exclusions
    const { data: exclusions, error: exclusionsError } = await supabase
      .from("exclusions")
      .select("*")
      .eq("user_id", user.id);

    if (exclusionsError) throw exclusionsError;

    // Calculate debt
    const bulughDate = calculateBulughDate(
      new Date(profile.birth_date),
      profile.bulugh_age
    );

    const debtRecords = (prayerRecords || []).map((r: any) => ({
      date: new Date(r.prayer_date),
      fajr: r.fajr,
      dhuhr: r.dhuhr,
      asr: r.asr,
      maghrib: r.maghrib,
      isha: r.isha,
      witr: r.witr,
    }));

    const exclusionPeriods = (exclusions || []).map((e: any) => ({
      type: e.exclusion_type,
      startDate: new Date(e.start_date),
      endDate: new Date(e.end_date),
    }));

    const debt = calculatePrayerDebt(
      debtRecords,
      bulughDate,
      exclusionPeriods,
      new Date()
    );

    // Save or update debt record
    const { error: upsertError } = await supabase
      .from("prayer_debt")
      .upsert(
        {
          user_id: user.id,
          fajr_debt: debt.fajr,
          dhuhr_debt: debt.dhuhr,
          asr_debt: debt.asr,
          maghrib_debt: debt.maghrib,
          isha_debt: debt.isha,
          witr_debt: debt.witr,
          total_debt: debt.total,
          last_calculated: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (upsertError) throw upsertError;

    return NextResponse.json({ debt });
  } catch (error) {
    console.error("Error calculating prayer debt:", error);
    return NextResponse.json(
      { error: "Failed to calculate prayer debt" },
      { status: 500 }
    );
  }
}
