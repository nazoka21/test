import { notFound } from "next/navigation";
import { VoiceArena } from "@/components/VoiceArena";
import { WORLDS, getWorld } from "@/data/worlds";

export function generateStaticParams() {
  return WORLDS.map((w) => ({ worldId: w.id }));
}

export default async function WorldPage({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = await params;
  if (!getWorld(worldId)) notFound();
  return <VoiceArena worldId={worldId} />;
}
