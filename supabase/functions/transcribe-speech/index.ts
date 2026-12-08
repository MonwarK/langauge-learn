// Supabase Edge Function: turns a learner's spoken answer into text with
// OpenAI's speech-to-text, so the app can check it against the phrase.
//
// The app records a short clip (see src/hooks/useSpeechCheck.ts) and sends
// its bytes as the request body, with an `x-language` header (e.g. "es").
//
// We never send the expected phrase to OpenAI: given a hint, the model can
// "hear" it in a silent clip, which would mark a non-answer as correct.
//
// Secrets (Supabase dashboard → Edge Functions → Secrets):
//   OPENAI_API_KEY   your OpenAI API key

import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";

const MODEL = "gpt-4o-mini-transcribe";
// Small text model that rewrites Japanese kanji as hiragana (see step 4).
const KANA_MODEL = "gpt-4o-mini";
// Clips are a few seconds long; anything bigger is a mistake.
const MAX_BYTES = 2 * 1024 * 1024;

// Users sign in with Clerk, so we check their token against Clerk's keys.
const CLERK_JWKS = createRemoteJWKSet(
  new URL("https://leading-sunbird-20.clerk.accounts.dev/.well-known/jwks.json"),
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-language",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // 1. Only signed-in users can use the (paid) speech service.
  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    await jwtVerify(token, CLERK_JWKS);
  } catch {
    return json({ error: "Not signed in" }, 401);
  }

  // 2. Read the clip and its language.
  const bytes = await req.arrayBuffer();
  const language = req.headers.get("x-language") ?? "";
  if (bytes.byteLength === 0) return json({ error: "No audio" }, 400);
  if (bytes.byteLength > MAX_BYTES) return json({ error: "Recording too long" }, 413);
  // The phone records AAC audio in an .m4a (MPEG-4) file.
  const audio = new File([bytes], "answer.m4a", { type: "audio/mp4" });

  // 3. Ask OpenAI for the text. The language makes recognition more accurate.
  const openaiForm = new FormData();
  openaiForm.append("file", audio);
  openaiForm.append("model", MODEL);
  if (language) openaiForm.append("language", language);

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}` },
    body: openaiForm,
  });

  if (!response.ok) {
    console.error("OpenAI transcription failed:", response.status, await response.text());
    return json({ error: "Transcription failed" }, 502);
  }

  const text = ((await response.json()) as { text: string }).text.trim();

  // 4. Most Japanese lessons are written in kana, but the transcriber often
  // uses kanji (私 instead of わたし). If it did, also send an all-hiragana
  // `reading`, and the app accepts a match with either one.
  const hasKanji = language === "ja" && /[\u4E00-\u9FFF]/.test(text);
  const reading = hasKanji ? await toHiragana(text) : text;

  return json({ text, reading });
});

async function toHiragana(text: string) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: KANA_MODEL,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Rewrite the user's Japanese text with every kanji replaced by its hiragana reading. " +
            "Keep kana, punctuation and word choice exactly as they are. Reply with the text only.",
        },
        { role: "user", content: text },
      ],
    }),
  });

  // If this fails, the original text is still a usable answer.
  if (!response.ok) {
    console.error("Kana conversion failed:", response.status, await response.text());
    return text;
  }
  const data = (await response.json()) as { choices: { message: { content: string } }[] };
  return data.choices[0]?.message.content.trim() || text;
}
