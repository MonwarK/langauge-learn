// Fields every question type shares (shown at the top of the lesson screen).
type BaseQuestion = {
  id: string;
  /** Big heading, e.g. "Choose the meaning" */
  title: string;
  /** Line under the heading, e.g. "Which phrase means “Good morning”?" */
  instruction: string;
  /** Mini lesson behind the help button: how to work out the answer. */
  help?: string;
};

// Multiple choice: pick the translation of the phrase on the card.
export type McqQuestion = BaseQuestion & {
  type: "mcq";
  phrase: string;
  hint: string;
  options: string[];
  /** Index into `options` */
  correctIndex: number;
  /**
   * What the speaker reads, in the course language (e.g. "きって").
   * "" hides the speaker. Missing: it reads the correct option.
   */
  say?: string;
};

// Fill in the blank: tap a word from the bank to complete the sentence
// `before ___ after`.
export type FillBlankQuestion = BaseQuestion & {
  type: "fill-blank";
  /** Translation shown on the card, e.g. "I am Alex." */
  phrase: string;
  before: string;
  after: string;
  /** Word bank */
  words: string[];
  /** Index into `words` */
  correctIndex: number;
  /**
   * What the speaker reads, in the course language.
   * "" hides the speaker. Missing: it reads the completed sentence.
   */
  say?: string;
};

// Tap to speak: say the phrase out loud.
export type SpeakQuestion = BaseQuestion & {
  type: "speak";
  /** Phrase to say, e.g. "Mucho gusto." */
  phrase: string;
  translation: string;
  /** Other spellings that also count, e.g. Japanese written in kana instead of kanji. */
  accepted?: string[];
};

export type Question = McqQuestion | FillBlankQuestion | SpeakQuestion;
