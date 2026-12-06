export type LanguageId = "es" | "fr" | "ja" | "it" | "de";

export type Language = {
  id: LanguageId;
  name: string;
  flag: string;
  tagline: string;
};
