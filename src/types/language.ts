import type { Tables } from "@/types/database";

// A row from the `languages` table, e.g. { id: "es", name: "Spanish", ... }
export type Language = Tables<"languages">;

export type LanguageId = Language["id"];
