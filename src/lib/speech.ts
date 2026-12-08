import * as Speech from "expo-speech";

import { supabase } from "@/lib/supabase";

// The device voice locale for each course language.
const LOCALES: Record<string, string> = {
  de: "de-DE",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
  ja: "ja-JP",
};

export function getSpeechLocale(languageId: string | null | undefined) {
  return LOCALES[languageId ?? ""] ?? "en-US";
}

// Reads a phrase out loud with the phone's built-in voice, a little slower
// than normal so learners can follow.
export function speakPhrase(
  phrase: string,
  languageId: string | null | undefined,
) {
  Speech.stop();
  Speech.speak(phrase, { language: getSpeechLocale(languageId), rate: 0.85 });
}

export function stopSpeaking() {
  Speech.stop();
}

// Reads a tapped answer aloud, but only if it's in the course language.
// Some Japanese questions have English or number answers ("Group 2", "3"),
// which would sound wrong in a Japanese voice. (Other course languages use
// the same alphabet as English, so we can't tell them apart this way.)
export function speakAnswer(answer: string, languageId: string) {
  if (languageId === "ja" && !/[\u3040-\u30FF\u4E00-\u9FFF]/.test(answer)) {
    return;
  }
  speakPhrase(answer, languageId);
}

// ---------- Turning a recording into text ----------

// Sends a recorded clip to the `transcribe-speech` Edge Function, which asks
// OpenAI what was said. The OpenAI key never leaves the server.
// We don't send the expected phrase: the server must judge only what it hears.
export async function transcribeSpeech(uri: string, languageId: string) {
  // Expo's fetch can read local files, so we load the recording's bytes and
  // send them as the request body. (Expo's fetch doesn't accept React
  // Native's { uri, name, type } FormData files.)
  const audio = await (await fetch(uri)).arrayBuffer();

  // `text` is what was heard; `reading` is the same in hiragana for Japanese
  // (identical to `text` for other languages).
  const { data, error } = await supabase.functions.invoke<{
    text: string;
    reading: string;
  }>("transcribe-speech", {
    body: audio,
    headers: { "x-language": languageId },
  });
  if (error) throw error;
  return { text: data?.text ?? "", reading: data?.reading ?? "" };
}

// ---------- Checking what the learner said ----------

// Share of the phrase that must be recognized to count as correct.
const PASS_SCORE = 0.8;

// Lowercase, no accents, no punctuation. Katakana becomes hiragana so
// Japanese matches whichever kana the recognizer writes.
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ァ-ヶ]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0x60),
    )
    .replace(/[\p{P}\p{S}]/gu, " ")
    .trim();
}

// Japanese has no spaces, so we compare it character by character.
// Every other course language is compared word by word.
function toUnits(text: string, languageId: string) {
  const clean = normalize(text);
  if (languageId === "ja") return [...clean.replace(/\s+/g, "")];
  return clean.split(/\s+/).filter(Boolean);
}

// 0 to 1: how much of the target was heard (each heard unit counts once).
function matchScore(target: string[], heard: string[]) {
  if (target.length === 0) return 0;
  const remaining = [...heard];
  let matched = 0;
  for (const unit of target) {
    const index = remaining.indexOf(unit);
    if (index !== -1) {
      matched += 1;
      remaining.splice(index, 1);
    }
  }
  return matched / target.length;
}

// Compares everything the recognizer thought it heard with the phrase
// (and any other accepted spellings), and keeps the best match.
export function checkSpeech(
  phrase: string,
  transcripts: string[],
  languageId: string,
  accepted: string[] = [],
) {
  let best = 0;
  for (const target of [phrase, ...accepted]) {
    const targetUnits = toUnits(target, languageId);
    for (const transcript of transcripts) {
      best = Math.max(
        best,
        matchScore(targetUnits, toUnits(transcript, languageId)),
      );
    }
  }
  return best >= PASS_SCORE;
}
