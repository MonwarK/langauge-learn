// Supabase Edge Function: generates questions for every lesson in a module
// that doesn't have any yet, using Claude, and saves them to lesson_questions.
//
// The app calls it when a user opens a module (see src/lib/questions.ts).
// Lessons are only generated once, so the total cost is capped at one
// Claude request per lesson, no matter how many users open the module.
//
// Secrets (Supabase dashboard → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY   your Claude API key
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import Anthropic from "npm:@anthropic-ai/sdk@1";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";

const MODEL = "claude-opus-5-5";
// Questions per lesson. The app shows a random 8 of these.
const COUNTS = { mcq: 8, fillBlank: 6, speak: 4 };

// Users sign in with Clerk, so we check their token against Clerk's keys.
const CLERK_JWKS = createRemoteJWKSet(
  new URL("https://leading-sunbird-20.clerk.accounts.dev/.well-known/jwks.json"),
);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);
const claude = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ---------- Types ----------

type Lesson = { id: string; position: number; title: string; subtitle: string; focus: string };
type Module = { id: string; position: number; title: string; language_id: string; lessons: Lesson[] };
type Language = { id: string; name: string; tagline: string };

type Output = {
  mcq: { english: string; hint: string; help: string; options: string[]; correctIndex: number }[];
  fillBlank: { english: string; before: string; after: string; words: string[]; correctIndex: number; help: string }[];
  speak: { phrase: string; translation: string; help: string }[];
};

// ---------- The shape Claude must answer with ----------

// Structured outputs guarantee the JSON matches this schema;
// toRows() below checks the parts a schema can't.
const stringArray = { type: "array", items: { type: "string" } };
const outputSchema = {
  type: "object",
  additionalProperties: false,
  required: ["mcq", "fillBlank", "speak"],
  properties: {
    mcq: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["english", "hint", "help", "options", "correctIndex"],
        properties: {
          english: { type: "string" },
          hint: { type: "string" },
          help: { type: "string" },
          options: stringArray,
          correctIndex: { type: "integer" },
        },
      },
    },
    fillBlank: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["english", "before", "after", "words", "correctIndex", "help"],
        properties: {
          english: { type: "string" },
          before: { type: "string" },
          after: { type: "string" },
          words: stringArray,
          correctIndex: { type: "integer" },
          help: { type: "string" },
        },
      },
    },
    speak: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["phrase", "translation", "help"],
        properties: {
          phrase: { type: "string" },
          translation: { type: "string" },
          help: { type: "string" },
        },
      },
    },
  },
};

// ---------- Prompt ----------

function buildPrompt(language: Language, module: Module, lesson: Lesson, earlierModules: string[]) {
  const moduleLessons = module.lessons
    .map((item) => `${item.position}. ${item.title} (${item.focus})`)
    .join("\n");

  return `You are writing practice questions for a beginner-friendly ${language.name} course in a language learning app. Learners speak English.

Course: ${language.name} (${language.tagline})
Earlier modules the learner has finished: ${earlierModules.join(", ") || "none, this is the first module"}
Current module: ${module.position}. ${module.title}
Lessons in this module:
${moduleLessons}

Write questions for lesson ${lesson.position}: "${lesson.title}"
Subtitle: ${lesson.subtitle}
Focus: ${lesson.focus}

Only use vocabulary and grammar from this lesson and the ones before it. Keep sentences short and natural, the way a native speaker would say them. Vary the questions; don't repeat the same phrase.

Write exactly:
- ${COUNTS.mcq} "mcq": "english" is a short English phrase. "options" has 3 ${language.name} phrases: one correct translation and two plausible wrong ones. "correctIndex" is the index of the correct one (vary its position). "hint" is a short friendly English clue (max 6 words) that doesn't give the answer away.
- ${COUNTS.fillBlank} "fillBlank": a ${language.name} sentence with one word missing, split into "before" and "after" the blank (either may be empty). "english" is the English translation of the full sentence. "words" has 4 or 5 single ${language.name} words: the missing word and similar distractors that are clearly wrong in this sentence. "correctIndex" is the index of the missing word.
- ${COUNTS.speak} "speak": a short ${language.name} "phrase" to say out loud and its English "translation".

Every question also has "help": a mini lesson (1–2 short English sentences) that teaches the rule or meaning needed to work out the answer, like a friendly teacher would. Explain the reasoning (e.g. which grammar rule applies and why) without just stating the answer. For "speak", give a pronunciation tip for the trickiest sound in the phrase.

Rules:
- All options in one question must be different, and all words in one word bank must be different.
- Write ${language.name} in its normal script with correct accents and punctuation.${language.id === "ja" ? "\n- For Japanese, write in the scripts this lesson has taught; use kana if unsure." : ""}`;
}

// ---------- Checks and conversion to the app's Question shape ----------

const isText = (value: string) => value.trim() !== "";
const allDifferent = (items: string[]) =>
  new Set(items.map((item) => item.trim().toLowerCase())).size === items.length;

// Turns Claude's answer into lesson_questions rows, dropping any question
// that would break the lesson screen.
function toRows(lessonId: string, languageName: string, output: Output) {
  const rows = [];

  for (const item of output.mcq) {
    const ok =
      isText(item.english) &&
      item.options.length >= 2 &&
      item.options.every(isText) &&
      allDifferent(item.options) &&
      item.correctIndex >= 0 &&
      item.correctIndex < item.options.length;
    if (!ok) continue;
    rows.push({
      lesson_id: lessonId,
      type: "mcq",
      data: {
        type: "mcq",
        title: "Choose the meaning",
        instruction: `Which phrase means “${item.english.replace(/[.!?]$/, "")}”?`,
        phrase: item.english,
        hint: item.hint,
        help: item.help,
        options: item.options,
        correctIndex: item.correctIndex,
      },
    });
  }

  for (const item of output.fillBlank) {
    const ok =
      isText(item.english) &&
      (isText(item.before) || isText(item.after)) &&
      item.words.length >= 2 &&
      item.words.every(isText) &&
      allDifferent(item.words) &&
      item.correctIndex >= 0 &&
      item.correctIndex < item.words.length;
    if (!ok) continue;
    rows.push({
      lesson_id: lessonId,
      type: "fill-blank",
      data: {
        type: "fill-blank",
        title: "Find the missing word",
        instruction: `Complete the sentence in ${languageName}.`,
        phrase: item.english,
        before: item.before.trim(),
        after: item.after.trim(),
        words: item.words,
        correctIndex: item.correctIndex,
        help: item.help,
      },
    });
  }

  for (const item of output.speak) {
    if (!isText(item.phrase) || !isText(item.translation)) continue;
    rows.push({
      lesson_id: lessonId,
      type: "speak",
      data: {
        type: "speak",
        title: "Let’s hear you",
        instruction: "Listen, then say the phrase out loud.",
        phrase: item.phrase,
        translation: item.translation,
        help: item.help,
      },
    });
  }

  return rows;
}

// ---------- Generate one lesson ----------

async function generateLesson(
  language: Language,
  module: Module,
  lesson: Lesson,
  earlierModules: string[],
) {
  // Streaming avoids request timeouts on long answers. Low effort keeps
  // the wait short, since the user is waiting in the app.
  const response = await claude.messages
    .stream({
      model: MODEL,
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: outputSchema },
      },
      messages: [{ role: "user", content: buildPrompt(language, module, lesson, earlierModules) }],
    })
    .finalMessage();

  if (response.stop_reason !== "end_turn") {
    throw new Error(`Claude stopped early (${response.stop_reason})`);
  }

  const textBlock = response.content.find((block) => block.type === "text");
  const output = JSON.parse(textBlock?.type === "text" ? textBlock.text : "{}") as Output;
  const rows = toRows(lesson.id, language.name, output);
  if (rows.length === 0) throw new Error("No valid questions");

  const { error } = await supabase.from("lesson_questions").insert(rows);
  if (error) throw error;
  return rows.length;
}

// ---------- Request handler ----------

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // 1. Only signed-in users can trigger generation.
  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    await jwtVerify(token, CLERK_JWKS);
  } catch {
    return json({ error: "Not signed in" }, 401);
  }

  // 2. Load the module, its lessons, its language and the earlier modules.
  const { moduleId } = await req.json();
  const { data: module } = await supabase
    .from("modules")
    .select("id, position, title, language_id, lessons(id, position, title, subtitle, focus)")
    .eq("id", moduleId)
    .order("position", { referencedTable: "lessons" })
    .maybeSingle<Module>();
  if (!module) return json({ error: "Module not found" }, 404);

  const { data: language } = await supabase
    .from("languages")
    .select("id, name, tagline")
    .eq("id", module.language_id)
    .single<Language>();
  const { data: earlier } = await supabase
    .from("modules")
    .select("title")
    .eq("language_id", module.language_id)
    .lt("position", module.position)
    .order("position");
  const earlierModules = (earlier ?? []).map((item) => item.title);

  // 3. Skip lessons that already have questions.
  const { data: existing } = await supabase
    .from("lesson_questions")
    .select("lesson_id")
    .in("lesson_id", module.lessons.map((lesson) => lesson.id));
  const done = new Set((existing ?? []).map((row) => row.lesson_id));
  const missing = module.lessons.filter((lesson) => !done.has(lesson.id));

  // 4. Generate the missing lessons at the same time.
  const results = await Promise.allSettled(
    missing.map((lesson) => generateLesson(language!, module, lesson, earlierModules)),
  );
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(`Lesson "${missing[index].title}" failed:`, result.reason);
    }
  });

  const generated = results.filter((result) => result.status === "fulfilled").length;
  return json({ generated, failed: missing.length - generated });
});
