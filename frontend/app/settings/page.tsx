import { Home } from "../../components/home";
import { requireRole } from "../../lib/auth";

export const instant = false;

export default async function Settings() {
  await requireRole([
    "platform_admin",
    "organization_owner",
  ]);

  return <Home initialActive="Settings" />;
}
