import { PageTitle } from "@/components/admin/AdminShell";
import { UsersManager } from "@/components/admin/UsersManager";

export default function WorkersPage() {
  return (
    <div>
      <PageTitle title="Workers" subtitle="Workers registered on the website. Verify their ID & work photos, and manage their ₹50/year membership." />
      <UsersManager role="worker" />
    </div>
  );
}
