import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export const revalidate = 0;

export async function GET() {
  try {
    const supabase = getSupabaseClient();

    // Fetch the 3 latest sessions from syllabal_user_metrics table
    const { data, error } = await supabase
      .from("syllabal_user_metrics")
      .select("language, created_at, total_conversation_time, total_turns")
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const headers = new Headers({
      "Cache-Control": "no-store",
    });

    return NextResponse.json(data, { headers });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
