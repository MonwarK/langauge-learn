export type LanguageId = "es" | "fr" | "ja" | "it" | "de";

export type Language = {
  id: LanguageId;
  name: string;
  flag: string;
  tagline: string;
  /** "Hello" in this language, shown on the home screen greeting. */
  greeting: string;
};
