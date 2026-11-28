import type { RecognitionErrorKind } from "@/lib/speech";

/** Picture-first, English-only notice (Zero-Russian policy). */
export function MicNotice({ kind }: { kind: RecognitionErrorKind | "unsupported" }) {
  const msg: Record<string, { icon: string; text: string }> = {
    "not-allowed": { icon: "🎤🔒", text: "Please allow the microphone. Ask a grown-up to help! You can tap the pictures for now." },
    unsupported: { icon: "🎤❌", text: "This browser can not hear you. Try Chrome or Edge! You can tap the pictures for now." },
    "no-speech": { icon: "🤫", text: "I did not hear you. Speak a little louder!" },
    network: { icon: "📶", text: "The internet is slow. Try again!" },
    other: { icon: "🙈", text: "Oops! Try again." },
  };
  const m = msg[kind] ?? msg.other;
  return (
    <div role="status" className="flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 text-lg font-bold text-slate-700 shadow">
      <span className="text-3xl">{m.icon}</span>
      <span>{m.text}</span>
    </div>
  );
}
