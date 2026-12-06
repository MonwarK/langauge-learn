import type { LearningModule } from "@/types/module";

// Mock modules for the home screen. Real lesson content comes later.
export const modules: LearningModule[] = [
  {
    id: "essentials",
    number: "01",
    title: "The essentials",
    description: "Greetings, names & everyday words",
    totalLessons: 5,
    completedLessons: 2,
  },
  {
    id: "out-in-the-world",
    number: "02",
    title: "Out in the world",
    description: "Cafés, directions & new places",
    totalLessons: 5,
    completedLessons: 0,
  },
];

// Mock "continue where you left off" lesson.
export const currentLesson = {
  title: "Your first conversations",
  moduleNumber: 1,
  lessonNumber: 3,
  totalLessons: 5,
};
