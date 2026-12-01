import { Home } from "../../components/home";
import { requireRole } from "../../lib/auth";

export const instant = false;

export default async function Projects() {
  await requireRole([
    "platform_admin",
    "organization_owner",
    "project_manager",
  ]);

  return <Home initialActive="Projects" />;
}
