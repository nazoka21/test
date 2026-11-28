"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, LayoutGrid, Layers, Search, Shuffle, Volume2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GLOSSARY } from "@/data/glossary";
import { RECOMMENDATIONS, getRec } from "@/data/recommendations";
import type { GlossaryTerm } from "@/data/types";
import { speak } from "@/lib/speech";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const say = (g: GlossaryTerm) => speak(`${g.term}. ${g.example}`, { rate: 0.95 });

export default function GlossaryPage() {
  const { learnedTerms } = useStore();
  const [rec, setRec] = useState<string | "all">("all");
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<"cards" | "list">("cards");
  const [order, setOrder] = useState<string[]>(() => GLOSSARY.map((g) => g.id));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const recsWithTerms = RECOMMENDATIONS.filter((r) => GLOSSARY.some((g) => g.rec === r.id));
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return order
      .map((id) => GLOSSARY.find((g) => g.id === id)!)
      .filter((g) => (rec === "all" || g.rec === rec) && (!n || `${g.term} ${g.abbr ?? ""} ${g.definition}`.toLowerCase().includes(n)));
  }, [order, rec, q]);

  const current = filtered[Math.min(idx, filtered.length - 1)];
  const go = (d: number) => { setFlipped(false); setIdx((i) => (filtered.length ? (i + d + filtered.length) % filtered.length : 0)); };
  const shuffle = () => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)); setIdx(0); setFlipped(false); };

  return (
    <div>
      <PageHeader
        title="FATF Glossary & Flashcards"
        description={`${learnedTerms.length} of ${GLOSSARY.length} terms marked as learned.`}
        actions={
          <div className="flex rounded-md border border-slate-300 bg-white p-0.5">
            <Button size="sm" variant={mode === "cards" ? "default" : "ghost"} onClick={() => setMode("cards")}><Layers /> Flashcards</Button>
            <Button size="sm" variant={mode === "list" ? "default" : "ghost"} onClick={() => setMode("list")}><LayoutGrid /> List</Button>
          </div>
        }
      />
      <div className="space-y-5 p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative lg:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }} placeholder="Search terms…" className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400" />
          </div>
          <div className="flex flex-wrap gap-1">
            {[{ id: "all", label: "All" }, ...recsWithTerms.map((r) => ({ id: r.id, label: r.id }))].map((r) => (
              <button key={r.id} type="button" onClick={() => { setRec(r.id); setIdx(0); setFlipped(false); }} className={cn("rounded px-2.5 py-1 font-mono text-xs transition", rec === r.id ? "bg-navy-800 text-white" : "bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-100")}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {rec !== "all" && <p className="text-sm text-slate-500"><span className="font-medium text-slate-700">{getRec(rec)?.title}.</span> {getRec(rec)?.summary}</p>}

        {filtered.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">No terms match your filter.</div>
        ) : mode === "cards" && current ? (
          <div className="mx-auto max-w-2xl">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>Card {Math.min(idx, filtered.length - 1) + 1} of {filtered.length}</span>
              <Button size="sm" variant="ghost" onClick={shuffle}><Shuffle /> Shuffle</Button>
            </div>
            <div className="[perspective:1200px]">
              <AnimatePresence mode="wait">
                <motion.button
                  key={current.id + String(flipped)}
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  initial={{ rotateY: flipped ? -90 : 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: flipped ? 90 : -90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-md"
                >
                  <Badge variant="rec">{current.rec}</Badge>
                  {!flipped ? (
                    <>
                      <div className="text-2xl font-semibold text-slate-900">{current.term}</div>
                      {current.abbr && <div className="font-mono text-lg text-navy-500">{current.abbr}</div>}
                      <div className="text-xs text-slate-400">Click to reveal definition</div>
                    </>
                  ) : (
                    <>
                      <p className="text-base text-slate-800">{current.definition}</p>
                      <p className="border-l-2 border-navy-300 pl-3 text-left text-sm italic text-slate-600">“{current.example}”</p>
                    </>
                  )}
                </motion.button>
              </AnimatePresence>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft /></Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => say(current)}><Volume2 /> Listen</Button>
                <Button variant={learnedTerms.includes(current.id) ? "subtle" : "default"} onClick={() => actions.toggleLearned(current.id)}>
                  <Check /> {learnedTerms.includes(current.id) ? "Learned" : "Mark learned"}
                </Button>
              </div>
              <Button variant="outline" size="icon" onClick={() => go(1)} aria-label="Next"><ChevronRight /></Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((g) => (
              <Card key={g.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-900">{g.term} {g.abbr && <span className="font-mono text-sm text-navy-500">({g.abbr})</span>}</div>
                  </div>
                  <Badge variant="rec">{g.rec}</Badge>
                </div>
                <p className="text-sm text-slate-700">{g.definition}</p>
                <p className="text-sm italic text-slate-500">“{g.example}”</p>
                <div className="mt-auto flex gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => say(g)}><Volume2 /> Listen</Button>
                  <Button size="sm" variant={learnedTerms.includes(g.id) ? "subtle" : "ghost"} onClick={() => actions.toggleLearned(g.id)}>
                    <Check /> {learnedTerms.includes(g.id) ? "Learned" : "Mark learned"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
