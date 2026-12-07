import { useEffect, useState } from "react";

import { ensureModuleQuestions } from "@/lib/questions";
import { supabase } from "@/lib/supabase";
import type { Question } from "@/types/lesson";

// How many questions one lesson shows. Each lesson has a bigger pool
// (made by the generate-questions Edge Function), so replays feel different.
const QUESTIONS_PER_LESSON = 8;

async function fetchQuestions(lessonId: string): Promise<Question[]> {
  const { data, error } = await supabase
    .from("lesson_questions")
    .select("id, data")
    .eq("lesson_id", lessonId);
  if (error) throw error;
  // `data` is stored in the Question shape; the row id becomes its id.
  return data.map(
    (row) => ({ ...(row.data as object), id: row.id }) as Question,
  );
}

// Loads a lesson's questions and picks a random set. If the lesson has no
// questions yet, it asks the server to generate the module first.
export function useLessonQuestions(
  lessonId: string | undefined,
  moduleId: string | undefined,
) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonId || !moduleId) return;
    // Ignore the answer if the screen closed before it arrived.
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        let pool = await fetchQuestions(lessonId);
        if (pool.length === 0 && !cancelled) {
          setIsGenerating(true);
          await ensureModuleQuestions(moduleId);
          pool = await fetchQuestions(lessonId);
        }
        if (cancelled) return;
        setQuestions(shuffle(pool).slice(0, QUESTIONS_PER_LESSON));
      } catch (error) {
        console.warn("Failed to load questions:", error);
        if (!cancelled) {
          setError("We couldn’t load this lesson. Please try again.");
        }
      }
      if (!cancelled) {
        setIsLoading(false);
        setIsGenerating(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [lessonId, moduleId]);

  return { questions, isLoading, isGenerating, error };
}

// Gives every item a random number, then sorts by it.
function shuffle<T>(items: T[]): T[] {
  return items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}
