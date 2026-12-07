import { useMemo } from "react";

import { useLearnStore } from "@/store/learnStore";
import type { LearningModule, Lesson } from "@/types/module";

export type PathModule = LearningModule & {
  completedLessons: number;
};

export type CurrentLesson = {
  lesson: Lesson;
  module: PathModule;
  /** 1-based position of the lesson inside its module. */
  lessonNumber: number;
};

// Combines the loaded modules with the user's completions:
// - how many lessons are done in each module
// - the current lesson (the first one not finished yet)
// - XP earned today
export function useLearningPath() {
  const modules = useLearnStore((state) => state.modules);
  const completions = useLearnStore((state) => state.completions);
  const isLoading = useLearnStore((state) => state.isPathLoading);

  return useMemo(() => {
    const completedIds = new Set(completions.map((item) => item.lesson_id));

    const pathModules: PathModule[] = modules.map((module) => ({
      ...module,
      completedLessons: module.lessons.filter((lesson) =>
        completedIds.has(lesson.id),
      ).length,
    }));

    let currentLesson: CurrentLesson | null = null;
    for (const module of pathModules) {
      const index = module.lessons.findIndex(
        (lesson) => !completedIds.has(lesson.id),
      );
      if (index !== -1) {
        currentLesson = {
          lesson: module.lessons[index],
          module,
          lessonNumber: index + 1,
        };
        break;
      }
    }

    const today = new Date().toDateString();
    const todayXp = completions
      .filter((item) => new Date(item.completed_at).toDateString() === today)
      .reduce((sum, item) => sum + item.xp_earned, 0);

    return {
      modules: pathModules,
      completedIds,
      currentLesson,
      todayXp,
      isLoading,
    };
  }, [modules, completions, isLoading]);
}
