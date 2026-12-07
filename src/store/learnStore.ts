import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import type { Language, LanguageId } from "@/types/language";
import type { LearningModule } from "@/types/module";
import type { LessonCompletion } from "@/types/profile";

type LearnState = {
  languages: Language[];
  /** true once the language list has been fetched (even if it failed). */
  languagesLoaded: boolean;
  /** Modules (with lessons) for the selected language. */
  modules: LearningModule[];
  /** Every lesson the signed-in user has finished. */
  completions: LessonCompletion[];
  isPathLoading: boolean;
  loadLanguages: () => Promise<void>;
  loadLearningPath: (languageId: LanguageId, userId: string) => Promise<void>;
  completeLesson: (lessonId: string) => Promise<void>;
  clearLearningPath: () => void;
};

export const useLearnStore = create<LearnState>()((set) => ({
  languages: [],
  languagesLoaded: false,
  modules: [],
  completions: [],
  isPathLoading: false,

  loadLanguages: async () => {
    const { data, error } = await supabase
      .from("languages")
      .select("*")
      .order("position");
    if (error) console.warn("Failed to load languages:", error.message);

    set({ languages: data ?? [], languagesLoaded: true });
  },

  loadLearningPath: async (languageId, userId) => {
    set({ isPathLoading: true });

    // Modules and their lessons in one request, both sorted by position.
    const modulesRequest = supabase
      .from("modules")
      .select("*, lessons(*)")
      .eq("language_id", languageId)
      .order("position")
      .order("position", { referencedTable: "lessons" });

    // Other users' completions are visible too (for leagues), so filter by user.
    const completionsRequest = supabase
      .from("lesson_completions")
      .select("lesson_id, xp_earned, completed_at")
      .eq("user_id", userId);

    const [modulesResult, completionsResult] = await Promise.all([
      modulesRequest,
      completionsRequest,
    ]);

    if (modulesResult.error) {
      console.warn("Failed to load modules:", modulesResult.error.message);
    }
    if (completionsResult.error) {
      console.warn("Failed to load progress:", completionsResult.error.message);
    }

    set({
      modules: modulesResult.data ?? [],
      completions: completionsResult.data ?? [],
      isPathLoading: false,
    });
  },

  completeLesson: async (lessonId) => {
    // The database sets the XP and updates the streak (see the migration).
    const { data, error } = await supabase
      .from("lesson_completions")
      .insert({ lesson_id: lessonId })
      .select("lesson_id, xp_earned, completed_at")
      .single();
    if (error) throw error;

    set((state) => ({ completions: [...state.completions, data] }));
  },

  clearLearningPath: () => set({ modules: [], completions: [] }),
}));
