// Fields every question type shares (shown at the top of the lesson screen).
type BaseQuestion = {
  id: string;
  /** Big heading, e.g. "Choose the meaning" */
  title: string;
  /** Line under the heading, e.g. "Which phrase means “Good morning”?" */
  instruction: string;
};

// Multiple choice: pick the translation of the phrase on the card.
export type McqQuestion = BaseQuestion & {
  type: "mcq";
  phrase: string;
  hint: string;
  options: string[];
  /** Index into `options` */
  correctIndex: number;
};

// Fill in the blank and tap to speak get added here as new types.
export type Question = McqQuestion;
