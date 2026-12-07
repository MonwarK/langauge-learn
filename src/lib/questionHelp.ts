import type { Question } from "@/types/lesson";

// The mini lesson shown behind the help button. Every seeded question has
// its own `help`; multiple choice falls back to its short hint.
export function getQuestionHelp(question: Question): string | undefined {
  if (question.help) return question.help;
  if (question.type === "mcq") return question.hint;
  return undefined;
}
