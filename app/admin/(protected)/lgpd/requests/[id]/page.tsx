import { LgpdRequestAdminDetail } from "./_client";

export const metadata = {
  title: "隐私保护申请",
};

export default async function AdminLgpdRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LgpdRequestAdminDetail id={id} />;
}
