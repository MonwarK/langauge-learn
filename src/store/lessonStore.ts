import { create } from "zustand";

const MAX_HEARTS = 5;

// State for the lesson in progress. Not persisted: the lesson screen
// resets it when you leave, so every lesson starts at question 1.
type LessonState = {
  questionIndex: number;
  hearts: number;
  resetLesson: () => void;
  nextQuestion: () => void;
  loseHeart: () => void;
};

export const useLessonStore = create<LessonState>()((set) => ({
  questionIndex: 0,
  hearts: MAX_HEARTS,
  resetLesson: () => set({ questionIndex: 0, hearts: MAX_HEARTS }),
  nextQuestion: () =>
    set((state) => ({ questionIndex: state.questionIndex + 1 })),
  loseHeart: () =>
    set((state) => ({ hearts: Math.max(state.hearts - 1, 0) })),
}));
