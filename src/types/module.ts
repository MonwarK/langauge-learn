export type LearningModule = {
  id: string;
  /** Display number, e.g. "01" */
  number: string;
  title: string;
  description: string;
  totalLessons: number;
  /** Mock progress for now — will come from the progress store later. */
  completedLessons: number;
};
