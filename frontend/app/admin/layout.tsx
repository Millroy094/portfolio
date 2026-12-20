import { cookies } from "next/headers";

import { ID_COOKIE } from "@/lib/auth/cookies";
import { getUserEmail } from "@/lib/auth/tokens";

import AdminShell from "./AdminShell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await getUserEmail((await cookies()).get(ID_COOKIE)?.value);

  return <AdminShell displayName={email ?? "Admin"}>{children}</AdminShell>;
}
