"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { GLOSSARY } from "@/data/glossary";
import { getRec } from "@/data/recommendations";
import { getScenario } from "@/data/scenarios";
import { useHydrated, useStore } from "@/lib/store";
import { PageHeader } from "./PageHeader";
import { ScoreTile } from "./ScoreTile";
import { Badge } from "./ui/badge";
import { buttonVariants } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";

const KIND_LABEL = { terminology: "Terminology", register: "Register", grammar: "Grammar" } as const;

export function SessionReport({ id }: { id: string }) {
  const hydrated = useHydrated();
  const { sessions } = useStore();
  const session = sessions.find((s) => s.id === id);
  const scenario = session ? getScenario(session.scenarioId) : undefined;

  if (!hydrated) {
    return <div className="space-y-4 p-6">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-200" />)}</div>;
  }
  if (!session || !scenario || !session.analysis) {
    return (
      <div className="p-6">
        <Card className="mx-auto max-w-lg p-8 text-center">
          <CardTitle>Session not found</CardTitle>
          <CardDescription className="mt-2">It may have been recorded in another browser, or local data was cleared.</CardDescription>
          <Link href="/" className={buttonVariants({ variant: "outline", className: "mt-4" })}>Back to dashboard</Link>
        </Card>
      </div>
    );
  }

  const a = session.analysis;
  const answered = a.turns.filter((t) => t.words > 0);
  const duration = session.endedAt ? Math.round((+new Date(session.endedAt) - +new Date(session.startedAt)) / 1000) : 0;

  return (
    <div>
      <PageHeader
        title="Post-Call Analytics"
        description={`${scenario.title} · ${session.difficulty === "strict" ? "Strict Auditor" : "Standard Partner"} · ${Math.floor(duration / 60)}m ${duration % 60}s · ${session.hintsUsed} hint(s)`}
        actions={
          <>
            <Link href={`/simulator/${scenario.id}`} className={buttonVariants({ variant: "outline" })}><RotateCcw /> Retry</Link>
            <Link href="/" className={buttonVariants()}>Dashboard <ArrowRight /></Link>
          </>
        }
      />
      <div className="space-y-6 p-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <ScoreTile label="Overall" value={a.scores.overall} suffix="%" />
          <ScoreTile label="FATF accuracy" value={a.scores.terminology} suffix="%" hint="Key concepts covered" />
          <ScoreTile label="Fluency" value={a.scores.fluency} suffix="%" hint="Elaboration, pace, fillers" />
          <ScoreTile label="Register & grammar" value={a.scores.register} suffix="%" hint="Professional phrasing" />
        </div>

        {answered.length === 0 && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">The call ended before you answered any question, so there is nothing to analyse yet. Retry the scenario.</div>
        )}

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="space-y-4 xl:col-span-2">
            {a.turns.map((t) => (
              <Card key={t.turnIndex}>
                <CardHeader>
                  <CardDescription>Question {t.turnIndex + 1}</CardDescription>
                  <CardTitle className="text-sm font-medium leading-relaxed">{t.question}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-md bg-slate-50 p-3 text-slate-700">
                    {t.answer || <span className="italic text-slate-400">No answer recorded.</span>}
                    {t.words > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                        <span>{t.words} words</span>
                        {t.wpm !== undefined && <span>· {t.wpm} wpm</span>}
                        {t.fillers > 0 && <span className="text-amber-700">· {t.fillers} filler(s)</span>}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">FATF logic check</div>
                    <ul className="space-y-1.5">
                      {t.covered.map((c) => (
                        <li key={c.id} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span>{c.label} <Badge variant="rec">{c.rec}</Badge></span></li>
                      ))}
                      {t.missed.map((c) => (
                        <li key={c.id} className="flex items-start gap-2">
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                          <span><span className="font-medium">{c.label}</span> <Badge variant="rec">{c.rec}</Badge><span className="block text-slate-500">{c.rationale}</span></span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {t.corrections.length > 0 && (
                    <div>
                      <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Executive feedback</div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="text-xs text-slate-500"><tr><th className="py-1 pr-3 font-medium">You said</th><th className="py-1 pr-3 font-medium">Professional alternative</th><th className="py-1 font-medium">Why</th></tr></thead>
                          <tbody className="divide-y divide-slate-100">
                            {t.corrections.map((c, i) => (
                              <tr key={i}>
                                <td className="py-1.5 pr-3 text-red-700 line-through decoration-red-300">{c.original}</td>
                                <td className="py-1.5 pr-3 font-medium text-emerald-800">{c.suggestion}</td>
                                <td className="py-1.5 text-slate-500"><Badge variant="outline" className="mr-1">{KIND_LABEL[c.kind]}</Badge>{c.note}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Coverage by Recommendation</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(a.recCoverage).map(([rec, c]) => (
                  <div key={rec}>
                    <div className="flex justify-between text-sm"><span><Badge variant="rec" className="mr-2">{rec}</Badge><span className="text-slate-600">{getRec(rec)?.title}</span></span><span className="tabular-nums text-slate-500">{c.covered}/{c.total}</span></div>
                    <Progress value={(c.covered / c.total) * 100} tone="auto" className="mt-1" />
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Glossary terms you used</CardTitle><CardDescription>Counted towards your active vocabulary.</CardDescription></CardHeader>
              <CardContent>
                {a.termsUsed.length ? (
                  <div className="flex flex-wrap gap-1">{a.termsUsed.map((tid) => { const g = GLOSSARY.find((x) => x.id === tid); return g ? <Badge key={tid} variant="success">{g.abbr ?? g.term}</Badge> : null; })}</div>
                ) : <p className="text-sm text-slate-500">None detected. Review the <Link className="text-navy-600 underline" href="/glossary">FATF Glossary</Link> before your next call.</p>}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
