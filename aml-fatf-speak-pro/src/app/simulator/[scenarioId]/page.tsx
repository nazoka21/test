import { notFound } from "next/navigation";
import { RoleplayCall } from "@/components/RoleplayCall";
import { SCENARIOS, getScenario } from "@/data/scenarios";

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ scenarioId: s.id }));
}

export default async function ScenarioPage({ params }: { params: Promise<{ scenarioId: string }> }) {
  const { scenarioId } = await params;
  if (!getScenario(scenarioId)) notFound();
  return <RoleplayCall scenarioId={scenarioId} />;
}
