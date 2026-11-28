import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SCENARIOS } from "@/data/scenarios";

export default function SimulatorPage() {
  return (
    <div>
      <PageHeader title="Voice Roleplay Simulator" description="Choose a case. You'll pick the counterpart's strictness on the next screen." />
      <div className="grid gap-5 p-6 lg:grid-cols-3">
        {SCENARIOS.map((s) => (
          <Link key={s.id} href={`/simulator/${s.id}`} className="group">
            <Card className="flex h-full flex-col transition group-hover:border-navy-400 group-hover:shadow-md">
              <CardHeader>
                <CardTitle>{s.title}</CardTitle>
                <CardDescription>{s.subtitle}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-4">
                <div className="flex flex-wrap gap-1">{s.recs.map((r) => <Badge key={r} variant="rec">{r}</Badge>)}</div>
                <div className="text-sm text-slate-600"><span className="font-medium text-slate-800">Your role: </span>{s.yourRole}</div>
                <div className="mt-auto flex items-center gap-3 rounded-md bg-slate-50 p-3 text-sm">
                  <UserRound className="h-8 w-8 rounded-full bg-navy-100 p-1.5 text-navy-700" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-slate-800">{s.counterpart.name}</div>
                    <div className="truncate text-xs text-slate-500">{s.counterpart.title}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
