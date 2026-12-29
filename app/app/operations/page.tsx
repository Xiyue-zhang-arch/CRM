import { redirect } from "next/navigation";
import { requireAuth, resolveActiveOrg } from "@/lib/auth/server";
import { roleAtLeast } from "@/lib/auth/types";
import { Operations } from "./Operations";
export const metadata = { title: "经营异常与复盘" };
export default async function OperationsPage() {
  const org = await resolveActiveOrg(await requireAuth());
  if (!org || !roleAtLeast(org.role, "manager")) redirect("/403");
  return <Operations key={org.orgId} orgId={org.orgId} />;
}
