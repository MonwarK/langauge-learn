import { supabase } from "@/lib/supabase";

// Modules being generated right now, so opening a module and then a
// lesson doesn't ask the server twice.
const inFlight = new Map<string, Promise<void>>();

// Asks the `generate-questions` Edge Function to create questions for any
// lesson in the module that doesn't have them yet. Quick if they all exist.
export function ensureModuleQuestions(moduleId: string): Promise<void> {
  const running = inFlight.get(moduleId);
  if (running) return running;

  const request = supabase.functions
    .invoke("generate-questions", { body: { moduleId } })
    .then(({ error }) => {
      if (error) throw error;
    })
    .finally(() => inFlight.delete(moduleId));

  inFlight.set(moduleId, request);
  return request;
}
