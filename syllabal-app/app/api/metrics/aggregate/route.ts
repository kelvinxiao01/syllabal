import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export const revalidate = 0;

export async function GET() {
  try {
    const supabase = getSupabaseClient();

    // Fetch all metrics rows
    const { data, error } = await supabase
      .from("syllabal_user_metrics")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({
        totalSessions: 0,
        totalConversationTime: 0,
        totalSpeakingTime: 0,
        totalTurns: 0,
        totalUniqueWords: 0,
        avgConfidence: 0,
        avgDiversity: 0,
      }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    // Aggregate the metrics
    const totalSessions = data.length;

    // Sum values
    const totalConversationTime = data.reduce(
      (sum, row) => sum + (row.total_conversation_time || 0),
      0
    );
    const totalSpeakingTime = data.reduce(
      (sum, row) => sum + (row.user_speaking_time || 0),
      0
    );
    const totalTurns = data.reduce(
      (sum, row) => sum + (row.total_turns || 0),
      0
    );
    const totalUniqueWords = data.reduce(
      (sum, row) => sum + (row.unique_words || 0),
      0
    );

    // Average values (confidence and diversity)
    const validConfidenceRows = data.filter(
      (row) => row.transcript_confidence != null && row.transcript_confidence > 0
    );
    const avgConfidence =
      validConfidenceRows.length > 0
        ? validConfidenceRows.reduce(
            (sum, row) => sum + row.transcript_confidence,
            0
          ) / validConfidenceRows.length
        : 0;

    const validDiversityRows = data.filter(
      (row) => row.vocabulary_diversity != null && row.vocabulary_diversity > 0
    );
    const avgDiversity =
      validDiversityRows.length > 0
        ? validDiversityRows.reduce(
            (sum, row) => sum + row.vocabulary_diversity,
            0
          ) / validDiversityRows.length
        : 0;

    const aggregated = {
      totalSessions,
      totalConversationTime,
      totalSpeakingTime,
      totalTurns,
      totalUniqueWords,
      avgConfidence,
      avgDiversity,
    };

    return NextResponse.json(aggregated, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
