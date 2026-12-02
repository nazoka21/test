"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, Lock } from "lucide-react";
import { getSound } from "@/data/sounds";
import { WORLDS } from "@/data/worlds";
import { dayKey, minutesToday, progressActions, streak, useProgress, type AgeGroup } from "@/lib/progress";
import { cn } from "@/lib/utils";

/**
 * Parent zone. Behind a parental gate (multiplication only an adult solves quickly).
 * The only place in the app with Russian text: it is for parents, not for the lesson.
 */
export default function ParentsPage() {
  const [gate, setGate] = useState<{ a: number; b: number } | null>(null);
  const [answer, setAnswer] = useState("");
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const p = useProgress();

  // Random numbers only on the client, so server and client render the same HTML.
  useEffect(() => {
    setGate({ a: 3 + Math.floor(Math.random() * 7), b: 3 + Math.floor(Math.random() * 7) });
  }, []);

  if (!open) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-100 px-4">
        <Lock className="h-12 w-12 text-slate-500" />
        <h1 className="text-center text-2xl font-black text-slate-800">Для родителей</h1>
        <p className="text-center text-lg text-slate-600">Решите пример, чтобы войти:</p>
        <form
          className="flex flex-col items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (gate && Number(answer) === gate.a * gate.b) setOpen(true);
            else { setAnswer(""); setGate({ a: 3 + Math.floor(Math.random() * 7), b: 3 + Math.floor(Math.random() * 7) }); }
          }}
        >
          <label htmlFor="gate" className="text-4xl font-black text-slate-800">{gate ? `${gate.a} × ${gate.b} = ?` : "…"}</label>
          <input
            id="gate"
            inputMode="numeric"
            autoComplete="off"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ""))}
            className="h-14 w-40 rounded-xl border border-slate-300 bg-white text-center text-2xl font-bold focus:outline-none focus:ring-4 focus:ring-sky-300"
          />
          <button type="submit" className="h-12 rounded-xl bg-slate-800 px-6 text-lg font-bold text-white">Войти</button>
        </form>
        <Link href="/" className="text-slate-500 underline">Назад к игре</Link>
      </main>
    );
  }

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = dayKey(d);
    return { k, label: d.toLocaleDateString("ru-RU", { weekday: "short" }), min: p.minutesByDay[k] ?? 0 };
  });
  const maxMin = Math.max(p.dailyLimit, ...last7.map((d) => d.min));
  const lessons = Object.values(p.worldRuns).reduce((a, b) => a + b, 0);
  const weak = Object.entries(p.weakSounds).filter(([, n]) => n > 0);

  return (
    <main className="min-h-screen bg-slate-100 pb-12">
      <div className="mx-auto max-w-3xl space-y-5 px-4 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-800">Родительская зона</h1>
          <Link href="/" aria-label="К игре" className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow"><Home className="h-6 w-6 text-slate-600" /></Link>
        </div>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Дней подряд", `${streak(p.lessonDays)}`],
            ["Уроков пройдено", `${lessons}`],
            ["Минут сегодня", `${minutesToday(p) >= 1 || !minutesToday(p) ? Math.round(minutesToday(p)) : "<1"} из ${p.dailyLimit}`],
            ["Звёзд", `${p.totalStars}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white p-4 shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
              <div className="mt-1 text-2xl font-black tabular-nums text-slate-800">{value}</div>
            </div>
          ))}
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Минуты практики за 7 дней</h2>
          <div className="mt-4 flex h-32 items-end gap-2">
            {last7.map((d) => (
              <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs tabular-nums text-slate-500">{d.min >= 1 ? Math.round(d.min) : d.min ? "<1" : ""}</span>
                <div className="w-full rounded-t bg-sky-500" style={{ height: `${Math.max(2, (d.min / maxMin) * 96)}px`, opacity: d.min ? 1 : 0.2 }} />
                <span className="text-xs text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Возраст ребёнка</h2>
          <p className="text-sm text-slate-500">«Малыши» — фразы из 1–3 слов, только картинки и звук, засчитывается любая попытка. «Школьники» — фразы-шаблоны, оценка звуков, свободный разговор.</p>
          <div className="flex gap-2">
            {([["little", "🐣 Малыши, 4–6"], ["big", "🚀 Школьники, 7–10"]] as [AgeGroup, string][]).map(([id, label]) => (
              <button key={id} type="button" onClick={() => progressActions.setAgeGroup(id)} className={cn("h-12 flex-1 rounded-xl border px-3 font-bold", p.ageGroup === id ? "border-slate-800 bg-slate-800 text-white" : "border-slate-300 bg-white text-slate-700")}>
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Лимит времени в день</h2>
          <p className="text-sm text-slate-500">Когда лимит исчерпан, приложение предлагает отдохнуть до завтра. Рекомендуем 5–10 минут для 4–6 лет и 10–15 минут для 7–10 лет.</p>
          <div className="flex flex-wrap gap-2">
            {[5, 10, 15, 20, 30].map((m) => (
              <button key={m} type="button" onClick={() => progressActions.setDailyLimit(m)} className={cn("h-12 min-w-[64px] rounded-xl border px-3 font-bold tabular-nums", p.dailyLimit === m ? "border-slate-800 bg-slate-800 text-white" : "border-slate-300 bg-white text-slate-700")}>
                {m} мин
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Что ребёнок уже говорит</h2>
          {p.chunks.length ? (
            <div className="flex flex-wrap gap-2">{p.chunks.map((c) => <span key={c} className="rounded-lg bg-sky-50 px-3 py-1 font-semibold text-sky-800">{c}</span>)}</div>
          ) : <p className="text-sm text-slate-500">Фразы-шаблоны появятся после первого урока в режиме «Школьники».</p>}
          <div className="text-sm text-slate-600">
            Пройденные миры: {WORLDS.filter((w) => p.worldRuns[w.id]).map((w) => `${w.emoji} ${w.title}`).join(", ") || "пока нет"}
          </div>
        </section>

        <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Звуки, которые стоит потренировать</h2>
          {weak.length ? (
            <ul className="space-y-1 text-slate-700">
              {weak.map(([id, n]) => <li key={id}><b>{getSound(id)?.ipa}</b> {getSound(id)?.label} — не получился {n} раз(а). Откройте с ребёнком Sound Lab.</li>)}
            </ul>
          ) : <p className="text-sm text-slate-500">Пока всё звучит хорошо.</p>}
        </section>

        <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Данные</h2>
          <p className="text-sm text-slate-500">Голос ребёнка не записывается и не сохраняется: распознавание идёт в браузере, хранится только прогресс на этом устройстве.</p>
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-red-700">Удалить весь прогресс без возможности восстановления?</span>
              <button type="button" onClick={() => { progressActions.reset(); setConfirmReset(false); }} className="h-10 rounded-lg bg-red-600 px-4 font-bold text-white">Удалить</button>
              <button type="button" onClick={() => setConfirmReset(false)} className="h-10 rounded-lg border border-slate-300 px-4 font-bold text-slate-700">Отмена</button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="h-10 rounded-lg border border-red-300 px-4 font-bold text-red-700">Сбросить прогресс</button>
          )}
        </section>
      </div>
    </main>
  );
}
