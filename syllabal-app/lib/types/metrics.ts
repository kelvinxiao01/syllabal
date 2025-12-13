export interface SessionMetrics {
  id?: number;
  total_conversation_time: number;
  user_speaking_time: number;
  average_response_time: number;
  user_turns: number;
  agent_turns: number;
  total_turns: number;
  vocabulary_diversity: number;
  unique_words: number;
  total_words: number;
  transcript_confidence: number;
  grammar_error_rate: number;
  clarification_count: number;
  proper_answer_count: number;
  follow_up_count: number;
  created_at: string;
}

export interface AggregatedMetrics {
  totalSessions: number;
  totalConversationTime: number;
  totalSpeakingTime: number;
  totalTurns: number;
  totalUniqueWords: number;
  avgConfidence: number;
  avgDiversity: number;
}
