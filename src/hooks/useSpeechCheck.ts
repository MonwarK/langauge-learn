import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio";
import { useEffect, useRef, useState } from "react";

import { stopSpeaking, transcribeSpeech } from "@/lib/speech";

// Recording stops by itself after this long, in case the learner forgets.
const MAX_RECORDING_MS = 10_000;
// Anything shorter is a mis-tap, not an answer, so we don't send it.
const MIN_RECORDING_MS = 600;

type Status = "idle" | "recording" | "checking";

type Options = {
  languageId: string;
  /** Called with what the learner said (plus its kana reading for Japanese). */
  onFinished: (transcripts: string[]) => void;
};

// Records the learner's answer, then asks the server what they said.
export function useSpeechCheck({ languageId, onFinished }: Options) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAt = useRef(0);

  // Don't let the auto-stop timer fire after leaving the question.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const stop = async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setStatus("checking");

    try {
      await recorder.stop();
      // Back to normal playback, so "Listen" uses the loudspeaker again.
      await setAudioModeAsync({ allowsRecording: false });
      if (!recorder.uri) throw new Error("No recording");

      if (Date.now() - startedAt.current < MIN_RECORDING_MS) {
        setError("That was too quick. Tap, say the phrase, then tap again.");
        setStatus("idle");
        return;
      }

      const { text, reading } = await transcribeSpeech(
        recorder.uri,
        languageId,
      );
      if (!text) {
        setError("We didn’t catch that. Tap the mic and try again.");
      } else {
        setTranscript(text);
        onFinished([text, reading]);
      }
    } catch (err) {
      console.warn("Speech check failed:", err);
      setError("Couldn’t check your answer. Please try again.");
    }
    setStatus("idle");
  };

  const start = async () => {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setError("Microphone access is off. You can turn it on in Settings.");
      return;
    }

    stopSpeaking();
    setTranscript("");
    setError(null);
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    startedAt.current = Date.now();
    setStatus("recording");
    timer.current = setTimeout(stop, MAX_RECORDING_MS);
  };

  return { status, transcript, error, start, stop };
}
