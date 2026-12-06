import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { LanguageId } from "@/types/language";

type LanguageState = {
  /** null until the user picks a language on the choose-language screen. */
  selectedLanguageId: LanguageId | null;
  /** true once the saved value has been loaded from AsyncStorage. */
  hasHydrated: boolean;
  setLanguage: (id: LanguageId) => void;
};

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      selectedLanguageId: null,
      hasHydrated: false,
      setLanguage: (id) => set({ selectedLanguageId: id }),
    }),
    {
      name: "language",
      storage: createJSONStorage(() => AsyncStorage),
      // Only save the language, not the hydration flag.
      partialize: (state) => ({ selectedLanguageId: state.selectedLanguageId }),
      onRehydrateStorage: () => () => {
        useLanguageStore.setState({ hasHydrated: true });
      },
    },
  ),
);
