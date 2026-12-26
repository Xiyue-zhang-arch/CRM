import { IncidentDetailClient } from "./_client";

export const metadata = { title: "平台管理 · 事件详情" };

export default async function AdminIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <IncidentDetailClient id={id} />;
}
