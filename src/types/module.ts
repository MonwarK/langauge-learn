export type Lesson = {
  id: string;
  title: string;
  subtitle: string;
};

export type LearningModule = {
  id: string;
  /** Display number, e.g. "01" */
  number: string;
  title: string;
  /** Short summary shown on the module card. */
  description: string;
  /** One-liner shown under the title on the module screen. */
  tagline: string;
  lessons: Lesson[];
  /** Mock progress for now — will come from the progress store later. */
  completedLessons: number;
};
