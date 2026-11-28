import { SessionReport } from "@/components/SessionReport";

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SessionReport id={id} />;
}
