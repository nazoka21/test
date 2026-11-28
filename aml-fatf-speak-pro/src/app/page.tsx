"use client";
import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ScoreTile } from "@/components/ScoreTile";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { GLOSSARY } from "@/data/glossary";
import { RECOMMENDATIONS } from "@/data/recommendations";
import { getScenario } from "@/data/scenarios";
import { useHydrated, useStore } from "@/lib/store";

export default function Dashboard() {
  const hydrated = useHydrated();
  const { sessions, learnedTerms } = useStore();
  const analysed = sessions.filter((s) => s.analysis);
  const avg = (k: "fluency" | "terminology" | "register" | "overall") =>
    analysed.length ? Math.round(analysed.reduce((a, s) => a + s.analysis!.scores[k], 0) / analysed.length) : 0;

  const activeTerms = new Set([...analysed.flatMap((s) => s.analysis!.termsUsed)]);

  const recStats = RECOMMENDATIONS.map((r) => {
    let covered = 0;
    let total = 0;
    analysed.forEach((s) => {
      const c = s.analysis!.recCoverage[r.id];
      if (c) { covered += c.covered; total += c.total; }
    });
    const terms = GLOSSARY.filter((g) => g.rec === r.id);
    const learned = terms.filter((t) => learnedTerms.includes(t.id) || activeTerms.has(t.id)).length;
    const practice = total ? covered / total : 0;
    const vocab = terms.length ? learned / terms.length : 0;
    return { ...r, pct: Math.round((total ? practice * 0.7 + vocab * 0.3 : vocab * 0.3) * 100), practiced: total > 0, learned, terms: terms.length };
  });

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Your speaking practice and mastery of the FATF Recommendations."
        actions={<Link href="/simulator" className={buttonVariants()}><PhoneCall /> Start a call</Link>}
      />
      <div className="space-y-6 p-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <ScoreTile label="Sessions" value={hydrated ? analysed.length : "–"} />
          <ScoreTile label="Avg. fluency" value={avg("fluency")} suffix="%" />
          <ScoreTile label="Avg. FATF accuracy" value={avg("terminology")} suffix="%" />
          <ScoreTile label="Avg. register" value={avg("register")} suffix="%" />
          <ScoreTile label="Active vocabulary" value={`${new Set([...activeTerms, ...learnedTerms]).size}/${GLOSSARY.length}`} hint={`${activeTerms.size} used in calls · ${learnedTerms.length} learned`} />
        </div>

        <div className="grid gap-6 xl:grid-cols-5">
          <Card className="xl:col-span-3">
            <CardHeader>
              <CardTitle>Progress by FATF Recommendation</CardTitle>
              <CardDescription>70% concept coverage in calls · 30% glossary terms learned or used</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recStats.map((r) => (
                <div key={r.id} className="grid grid-cols-[3.5rem_1fr_3rem] items-center gap-3">
                  <Badge variant="rec" className="justify-center">{r.id}</Badge>
                  <div className="min-w-0">
                    <div className="flex flex-col text-sm sm:flex-row sm:justify-between sm:gap-2">
                      <span className="text-slate-700 sm:truncate" title={r.summary}>{r.title}</span>
                      <span className="shrink-0 text-xs text-slate-400">{r.practiced ? "" : "not practised · "}{r.learned}/{r.terms} terms</span>
                    </div>
                    <Progress value={r.pct} className="mt-1" />
                  </div>
                  <span className="text-right text-sm tabular-nums text-slate-600">{r.pct}%</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Recent sessions</CardTitle>
              <CardDescription>Open a session for the full post-call analysis.</CardDescription>
            </CardHeader>
            <CardContent>
              {!hydrated ? (
                <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />)}</div>
              ) : analysed.length === 0 ? (
                <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  No sessions yet. Run your first roleplay to see analytics here.
                  <div className="mt-3"><Link href="/simulator" className={buttonVariants({ variant: "outline", size: "sm" })}>Open simulator</Link></div>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {analysed.slice(0, 8).map((s) => (
                    <li key={s.id}>
                      <Link href={`/sessions/${s.id}`} className="flex items-center gap-3 py-3 hover:bg-slate-50">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-slate-800">{getScenario(s.scenarioId)?.title ?? s.scenarioId}</div>
                          <div className="text-xs text-slate-500">
                            {new Date(s.startedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · {s.difficulty === "strict" ? "Strict Auditor" : "Standard Partner"}
                          </div>
                        </div>
                        <Badge variant={s.analysis!.scores.overall >= 75 ? "success" : s.analysis!.scores.overall >= 50 ? "warning" : "danger"}>{s.analysis!.scores.overall}%</Badge>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
