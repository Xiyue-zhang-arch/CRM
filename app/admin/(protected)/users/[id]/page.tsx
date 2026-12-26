import { UserDetailClient } from "./_client";

export const metadata = { title: "平台管理 · 用户详情" };

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserDetailClient id={id} />;
}
