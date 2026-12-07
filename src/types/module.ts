import type { Tables } from "@/types/database";

export type Lesson = Tables<"lessons">;

// A module with its lessons, as loaded by `select("*, lessons(*)")`.
export type LearningModule = Tables<"modules"> & {
  lessons: Lesson[];
};
