import { NewTenantForm } from "./_form";
import { ParentLink } from "@/components/shell/ParentLink";

export const metadata = { title: "平台管理 · 新建租户" };

export default function NewTenantPage() {
  return (
    <div className="space-y-3">
      <ParentLink href="/admin/tenants" label="Tenants" />
      <NewTenantForm />
    </div>
  );
}
